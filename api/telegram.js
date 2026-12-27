import crypto from 'node:crypto';
import admin from 'firebase-admin';

function getDb(){
  if(!process.env.TELEGRAM_BOT_TOKEN) throw new Error('TELEGRAM_BOT_TOKEN belum diatur.');
  if(!process.env.FIREBASE_SERVICE_ACCOUNT_JSON) throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON belum diatur.');
  if(!admin.apps.length){
    const service=JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    admin.initializeApp({credential:admin.credential.cert(service),projectId:service.project_id||'wistara-finance'});
  }
  return admin.firestore();
}
function verifyInitData(initData){
  const token=process.env.TELEGRAM_BOT_TOKEN;
  if(!token||!initData||typeof initData!=='string'||initData.length>8192) throw new Error('Sesi Telegram tidak valid. Buka Mini App dari bot resmi.');
  const params=new URLSearchParams(initData),hash=params.get('hash');
  if(!hash) throw new Error('Data verifikasi Telegram tidak lengkap.');
  params.delete('hash');
  const check=[...params.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>`${k}=${v}`).join('\n');
  const secret=crypto.createHmac('sha256','WebAppData').update(token).digest();
  const expected=crypto.createHmac('sha256',secret).update(check).digest('hex');
  const a=Buffer.from(expected,'hex'),b=Buffer.from(hash,'hex');
  if(a.length!==b.length||!crypto.timingSafeEqual(a,b)) throw new Error('Verifikasi Telegram gagal.');
  const authDate=Number(params.get('auth_date')||0);
  if(!authDate||Math.abs(Date.now()/1000-authDate)>86400) throw new Error('Sesi Telegram kedaluwarsa. Tutup dan buka kembali bot.');
  const user=JSON.parse(params.get('user')||'{}');
  if(!user.id) throw new Error('Identitas Telegram tidak ditemukan.');
  return String(user.id);
}
function send(res,status,data){res.status(status).setHeader('Content-Type','application/json; charset=utf-8').setHeader('Cache-Control','no-store').json(data)}
export default async function handler(req,res){
  if(req.method!=='POST') return send(res,405,{ok:false,error:'Method tidak diizinkan.'});
  try{
    const db=getDb(),telegramId=verifyInitData(req.body?.initData),action=req.body?.action;
    const linkRef=db.collection('telegramLinks').doc(telegramId);
    if(action==='pair'){
      const code=String(req.body?.code||'').replace(/\D/g,'');
      if(!/^\d{6}$/.test(code)) return send(res,400,{ok:false,error:'Masukkan kode 6 digit dari Pengaturan WISTARA FINANCE.'});
      const matches=await db.collectionGroup('telegramPairings').where('code','==',code).limit(2).get();
      const valid=matches.docs.find(d=>d.data().used!==true&&d.data().expiresAt?.toMillis?.()>Date.now());
      if(!valid) return send(res,400,{ok:false,error:'Kode tidak ditemukan atau sudah kedaluwarsa. Buat kode baru dari Pengaturan.'});
      const uid=valid.ref.parent.parent?.id;
      if(!uid||valid.data().uid!==uid) return send(res,400,{ok:false,error:'Kode penghubung tidak valid.'});
      await db.runTransaction(async tx=>{const fresh=await tx.get(valid.ref);if(!fresh.exists||fresh.data().used===true||fresh.data().expiresAt.toMillis()<=Date.now())throw new Error('Kode sudah dipakai atau kedaluwarsa.');tx.update(fresh.ref,{used:true,usedAt:admin.firestore.FieldValue.serverTimestamp()});tx.set(linkRef,{uid,telegramId,linkedAt:admin.firestore.FieldValue.serverTimestamp()});});
      return send(res,200,{ok:true,message:'Akun WISTARA FINANCE berhasil dihubungkan.'});
    }
    const link=await linkRef.get();
    if(!link.exists) return send(res,401,{ok:false,error:'Akun belum terhubung. Pilih Hubungkan akun terlebih dahulu.'});
    const uid=link.data().uid,root=db.collection('wistaraFinanceUsers').doc(uid);
    if(action==='wallets'){
      const snap=await root.collection('wallets').get();
      return send(res,200,{ok:true,wallets:snap.docs.map(d=>({id:d.id,name:String(d.data().name||'Dompet')}))});
    }
    if(action==='create'){
      const p=req.body?.transaction||{},type=p.type;
      if(!['income','expense','transfer'].includes(type))return send(res,400,{ok:false,error:'Jenis transaksi tidak valid.'});
      const amount=Number(p.amount),date=String(p.date||'');
      if(!Number.isSafeInteger(amount)||amount<1||amount>1000000000000||!/^\d{4}-\d{2}-\d{2}$/.test(date))return send(res,400,{ok:false,error:'Nominal atau tanggal tidak valid.'});
      const walletId=String(p.walletId||''),toId=String(p.toId||'');
      const [w1,w2]=await Promise.all([root.collection('wallets').doc(walletId).get(),type==='transfer'?root.collection('wallets').doc(toId).get():Promise.resolve(null)]);
      if(!w1.exists||(type==='transfer'&&(!w2?.exists||walletId===toId)))return send(res,400,{ok:false,error:'Dompet tidak ditemukan atau tujuan transfer sama.'});
      const categories=['Umum','Makan','Belanja','Transportasi','Tagihan','Gaji','Usaha','Penjualan','Transfer','Kesehatan','Pendidikan','Lainnya'];
      const category=categories.includes(p.category)?p.category:'Umum';
      const note=String(p.note||'').slice(0,120);
      const proof=typeof p.proof==='string'&&p.proof.startsWith('data:image/')&&p.proof.length<900000?p.proof:'';
      const daily=root.collection('dailyCodes').doc(date.replaceAll('-',''));let serial=0;
      await db.runTransaction(async tx=>{const snap=await tx.get(daily);serial=(snap.exists?Number(snap.data().count)||0:0)+1;tx.set(daily,{date,count:serial,updatedAt:admin.firestore.FieldValue.serverTimestamp()},{merge:true});});
      const code=`TRX-${date.replaceAll('-','').slice(2)}-${String(serial).padStart(4,'0')}`;
      const data={type,amount,date,category,note,code,createdAt:admin.firestore.FieldValue.serverTimestamp(),updatedAt:admin.firestore.FieldValue.serverTimestamp(),source:'telegram'};
      if(type==='transfer'){data.fromId=walletId;data.toId=toId}else data.walletId=walletId;
      if(proof)data.proof=proof;
      const ref=await root.collection('transactions').add(data);
      return send(res,200,{ok:true,id:ref.id,code,message:`Transaksi ${code} berhasil disimpan.`});
    }
    return send(res,400,{ok:false,error:'Aksi tidak dikenal.'});
  }catch(e){console.error('telegram api:',e);return send(res,500,{ok:false,error:e.message||'Terjadi kesalahan server.'});}
}
