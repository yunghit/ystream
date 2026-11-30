import { useState, type FormEvent } from 'react';
import { updateProfile } from 'firebase/auth';
import { ArrowLeft, Heart, Play, UserRound } from 'lucide-react';
import { viewerAuth } from './firebase';
import { catalog, type MediaItem } from './data';
import { readProgress, removeProgress } from './library';
import type { Account } from './api';

type Props = { user: Account | null; watchlist: string[]; onSave: (id: string) => void; onOpen: (item: MediaItem, page?: 'player') => void; onBack: () => void; onLogin: () => void; onLogout: () => void; onUserChange: (user: Account) => void };
export default function Profile({ user, watchlist, onSave, onOpen, onBack, onLogin, onLogout, onUserChange }: Props) {
  const [tab, setTab] = useState<'watching'|'watchlist'|'profile'>('watching');
  const [name, setName] = useState(user?.name || '');
  const [message, setMessage] = useState('');
  const [progress, setProgress] = useState(() => readProgress(user?.id || null));
  const inProgress = catalog.filter(item => progress[item.id] && progress[item.id].seconds < progress[item.id].duration * .95).sort((first, second) => progress[second.id].updatedAt - progress[first.id].updatedAt);
  const saved = catalog.filter(item => watchlist.includes(item.id));
  const saveProfile = async (event: FormEvent) => {
    event.preventDefault(); setMessage('');
    if (!viewerAuth.currentUser || user?.role !== 'viewer') { setMessage('Profile editing is available for viewer accounts.'); return; }
    if (!name.trim()) { setMessage('Please enter a display name.'); return; }
    try { await updateProfile(viewerAuth.currentUser, { displayName: name.trim() }); onUserChange({ ...user, name: name.trim() }); setMessage('Your display name was saved.'); } catch { setMessage('Could not save your profile. Please try again.'); }
  };
  return <section className="my-stuff"><button className="back" onClick={onBack}><ArrowLeft/> Back to browsing</button><div className="profile-heading"><div><p className="kicker">YOUR SPACE</p><h1>{user ? `Hello, ${user.name}` : 'My stuff'}</h1><p>Your watchlist and viewing progress, all in one place.</p></div>{user ? <button className="secondary" onClick={onLogout}>Sign out</button> : <button className="primary" onClick={onLogin}>Sign in</button>}</div><div className="profile-tabs"><button className={tab==='watching'?'active':''} onClick={()=>setTab('watching')}>Continue watching</button><button className={tab==='watchlist'?'active':''} onClick={()=>setTab('watchlist')}>My watchlist <span>{saved.length}</span></button><button className={tab==='profile'?'active':''} onClick={()=>setTab('profile')}>My profile</button></div><p className="storage-note">Watchlist and viewing progress are saved in this browser on this device.</p>{tab==='profile' ? <div className="profile-card"><UserRound/><h2>Personal details</h2>{user ? <form onSubmit={saveProfile}><label>Display name<input value={name} onChange={event=>setName(event.target.value)} maxLength={80} /></label><label>Email address<input value={user.email} readOnly /></label><p>Email changes are not available here yet.</p>{user.role==='viewer'&&<button className="primary" type="submit">Save changes</button>}{message&&<p role="status">{message}</p>}</form> : <><p>Sign in to view your account details and edit your display name.</p><button className="primary" onClick={onLogin}>Sign in</button></>}</div> : <div><h2>{tab==='watching'?'Continue watching':'My watchlist'}</h2>{(tab==='watching'?inProgress:saved).length ? <div className="library-grid">{(tab==='watching'?inProgress:saved).map(item=><article className="library-card" key={item.id}><button className="library-poster" onClick={()=>onOpen(item,tab==='watching'?'player':undefined)}><img src={item.image} alt=""/><span><Play fill="currentColor"/> {tab==='watching'?'Resume':'View details'}</span></button><h3>{item.title}</h3><p>{item.year} · {item.kind}</p>{tab==='watching'&&<div className="library-progress"><i style={{width:`${Math.min(100,progress[item.id].seconds/progress[item.id].duration*100)}%`}}/></div>}<button className="library-remove" onClick={()=>{if(tab==='watching'){removeProgress(user?.id||null,item.id);setProgress(readProgress(user?.id||null))}else onSave(item.id)}}>{tab==='watching'?'Remove from history':<><Heart/> Remove from watchlist</>}</button></article>)}</div>:<div className="library-empty"><Heart/><h3>{tab==='watching'?'Nothing watched yet':'Your watchlist is empty'}</h3><p>{tab==='watching'?'Start a video and your progress will appear here.':'Add a title using the plus button while browsing.'}</p><button className="secondary" onClick={onBack}>Explore titles</button></div>}</div>}</section>;
}
