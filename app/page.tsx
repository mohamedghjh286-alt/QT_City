"use client";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

type Profile = { id: string; username: string; display_name: string | null };
type Wallet = { balance: number };
type World = { id: number; game_day_seconds: number; world_started_at: string; paused: boolean };
const money = (n: number) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(n) + " ج.م";

export default function Home() {
  const [user,setUser] = useState<User|null>(null), [profile,setProfile] = useState<Profile|null>(null);
  const [wallet,setWallet] = useState<Wallet|null>(null), [world,setWorld] = useState<World|null>(null);
  const [gameTime,setGameTime] = useState("—"), [mode,setMode] = useState<"signup"|"login">("signup");
  const [email,setEmail] = useState(""), [password,setPassword] = useState("");
  const [username,setUsername] = useState(""), [displayName,setDisplayName] = useState("");
  const [busy,setBusy] = useState(false), [message,setMessage] = useState(""), [loading,setLoading] = useState(true);
  const supabase = useMemo(() => { try { return getSupabase(); } catch { return null; } }, []);

  const loadPlayer = useCallback(async (u: User) => {
    if (!supabase) return;
    const [p,w,g] = await Promise.all([
      supabase.from("player_profiles").select("id,username,display_name").eq("id",u.id).maybeSingle(),
      supabase.from("player_wallets").select("balance").eq("player_id",u.id).maybeSingle(),
      supabase.rpc("get_world_settings")
    ]);
    if (p.error) setMessage("مشكلة في ملف اللاعب: "+p.error.message); else setProfile(p.data as Profile|null);
    if (w.error) setMessage("مشكلة في المحفظة: "+w.error.message); else setWallet(w.data as Wallet|null);
    if (g.error) setMessage("شغّل ملف supabase/01_setup.sql أولًا لإعداد ساعة العالم.");
    else { const row = Array.isArray(g.data) ? g.data[0] : g.data; setWorld((row as World) ?? null); }
  },[supabase]);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    let active = true;
    supabase.auth.getSession().then(({data}) => {
      if (!active) return;
      setUser(data.session?.user ?? null);
      if (data.session?.user) void loadPlayer(data.session.user).finally(()=>active && setLoading(false));
      else setLoading(false);
    });
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_e,session) => {
      if (!active) return;
      const u = session?.user ?? null; setUser(u);
      if (u) { setLoading(true); window.setTimeout(()=>void loadPlayer(u).finally(()=>active && setLoading(false)),0); }
      else { setProfile(null); setWallet(null); setLoading(false); }
    });
    return () => { active=false; subscription.unsubscribe(); };
  },[supabase,loadPlayer]);

  useEffect(() => {
    if (!world) return;
    const tick = () => {
      const elapsed = world.paused ? 0 : Math.max(0,Date.now()-new Date(world.world_started_at).getTime());
      const dayMs = Math.max(1,world.game_day_seconds)*1000, mins = Math.floor(((elapsed%dayMs)/dayMs)*1440);
      setGameTime(String(Math.floor(mins/60)).padStart(2,"0")+":"+String(mins%60).padStart(2,"0"));
    };
    tick(); const id=window.setInterval(tick,1000); return ()=>window.clearInterval(id);
  },[world]);

  async function auth(e: FormEvent) {
    e.preventDefault(); if (!supabase) return; setBusy(true); setMessage("");
    if (mode==="signup") {
      const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{data:{username:username.trim(),display_name:displayName.trim()||username.trim()}}});
      if(error) setMessage(error.message);
      else setMessage(data.session ? "تم إنشاء الحساب، جاري تجهيز شخصيتك..." : "تم التسجيل. راجع بريدك الإلكتروني لتأكيد الحساب ثم سجّل الدخول.");
    } else {
      const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
      if(error) setMessage(error.message);
    }
    setBusy(false);
  }
  async function logout() { if(supabase) await supabase.auth.signOut(); }

  if (!supabase) return <main className="center"><section className="card"><b className="logo">QT</b><p className="gold">QT CITY · V1</p><h1>اربط قاعدة البيانات للبدء</h1><p>أضف NEXT_PUBLIC_SUPABASE_URL و NEXT_PUBLIC_SUPABASE_ANON_KEY في ملف .env.local. راجع README.</p></section></main>;

  return <main className="wrap">
    <header><a className="brand" href="#"><b className="logo">QT</b><span><strong>QT CITY</strong><small>عالمك يبدأ هنا</small></span></a><div className="online"><i/> العالم {world?.paused?"متوقف":"يعمل"} {user&&<button className="ghost" onClick={logout}>خروج</button>}</div></header>
    <section className="hero"><div><p className="gold">YOUR WORLD · YOUR RULES</p><h1>ابنِ حياتك.<br/><em>اصنع إمبراطوريتك.</em></h1><p className="desc">ابدأ من الصفر، اشتغل، استثمر، امتلك العقارات، أسّس الشركات، وتعاون أو نافس أصدقاءك في مدينة واحدة.</p>{!user&&<a className="cta" href="#account">ابدأ رحلتك ←</a>}</div><div className="planet"><div className="ring r1"/><div className="ring r2"/><div className="core"><b>QT</b><small>THE CITY</small></div><span className="node n1">⌂</span><span className="node n2">▦</span><span className="node n3">◇</span></div></section>
    <section className="stats"><article><small>مدة اليوم داخل اللعبة</small><b>{world?world.game_day_seconds/60+" دقائق حقيقية":"—"}</b></article><article><small>الساعة داخل المدينة</small><b>{gameTime}</b></article><article><small>حالة العالم</small><b>{world?(world.paused?"متوقف مؤقتًا":"مفتوح الآن"):"بانتظار الربط"}</b></article></section>
    {user ? <section className="dashboard"><div className="heading"><div><p className="gold">PLAYER DASHBOARD</p><h2>أهلاً بيك في مدينتك</h2></div><span className="pill">متصل</span></div><div className="player"><div className="avatar">{(profile?.display_name||profile?.username||"؟").slice(0,1)}</div><div className="playername"><small>ملف اللاعب</small><h3>{profile?.display_name||profile?.username||(loading?"جاري التجهيز...":"الملف غير موجود")}</h3><small>@{profile?.username||"..."}</small></div><div className="balance"><small>رصيد المحفظة</small><b>{wallet?money(Number(wallet.balance)):"..."}</b></div></div>{!loading&&!profile&&<p className="notice">ملف اللاعب غير موجود. تأكد من تشغيل SQL المرفق قبل التسجيل.</p>}{!loading&&profile&&!wallet&&<p className="notice">ملف اللاعب موجود لكن المحفظة غير موجودة. سنعالجها قبل تشغيل الاقتصاد.</p>}<div className="heading sections"><div><p className="gold">CITY SERVICES</p><h2>أقسام المدينة</h2></div><small>هنفعّلها بالتدريج</small></div><div className="features">{[["⌂","العقارات","امتلك بيت أو محل أو مكتب."],["▦","الشركات","أسّس شركتك وعيّن موظفين."],["↗","الوظائف","قدّم على وظيفة وابدأ تكسب."],["◇","السوق","بيع واشتري مع اللاعبين."],["▣","المركبات","امتلك عربيتك وتنقّل."],["◎","الجمعيات","ادخل جمعية مع أصدقائك."]].map(([i,t,d])=><article key={t}><b>{i}</b><div><strong>{t}</strong><small>{d}</small></div><span>قريبًا</span></article>)}</div></section> : <section className="account" id="account"><div className="intro"><p className="gold">CREATE YOUR STORY</p><h2>مكانك مستنيك في QT City</h2><p>أنشئ حسابك وابدأ تكوين شخصيتك. تقدمك هيتحفظ على حسابك.</p><ul><li>عالم اقتصادي متكامل</li><li>مدينة تجمعك بأصحابك</li><li>تقدم محفوظ على حسابك</li></ul></div><form className="auth card" onSubmit={auth}><div className="tabs"><button type="button" className={mode==="signup"?"selected":""} onClick={()=>setMode("signup")}>حساب جديد</button><button type="button" className={mode==="login"?"selected":""} onClick={()=>setMode("login")}>تسجيل الدخول</button></div><h2>{mode==="signup"?"ابدأ مغامرتك":"نورت مدينتك تاني"}</h2><p className="muted">{mode==="signup"?"اختار اسمك وأنشئ حسابك.":"سجّل دخولك وكمل من آخر نقطة."}</p>{mode==="signup"&&<><label>اسم اللاعب</label><input required minLength={3} maxLength={24} value={username} onChange={e=>setUsername(e.target.value.replace(/\s/g,"_"))} placeholder="player_01"/><label>الاسم الظاهر (اختياري)</label><input maxLength={32} value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder="اسمك داخل المدينة"/></>}<label>البريد الإلكتروني</label><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/><label>كلمة المرور</label><input required type="password" minLength={6} value={password} onChange={e=>setPassword(e.target.value)} placeholder="6 أحرف على الأقل"/><button className="submit" disabled={busy}>{busy?"لحظة واحدة...":mode==="signup"?"إنشاء الحساب":"دخول إلى المدينة"}</button>{message&&<p className="notice">{message}</p>}<small className="muted">بياناتك تُحفظ في قاعدة بيانات QT City.</small></form></section>}
    <footer><span>QT CITY © 2026</span><span>مدينة واحدة · فرص بلا حدود</span></footer>
  </main>;
}
