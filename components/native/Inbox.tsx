'use client'
import {useState} from 'react'
import type {UiStrings} from '@/lib/ui-strings'
export default function Inbox({u}:{u:UiStrings}){
 const [ready,set]=useState(false),[state,status]=useState(''),busy=state===u.sending
 return <form data-shipsite-contact="" onSubmit={async e=>{e.preventDefault();if(!ready||busy)return;const form=e.currentTarget;status(u.sending);try{const r=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});if(!r.ok||!(await r.json()).ok){status(r.status===429?u.rateNote:u.sendFailed);return}form.reset();set(false);status(u.sentNote)}catch{status(u.sendFailed)}}}>
 <label>{u.person}<input name="name" maxLength={100} disabled={busy}/></label><label>{u.reply}<input type="email" name="email" maxLength={254} disabled={busy}/></label><label>{u.note}<textarea rows={4} required name="message" maxLength={5000} disabled={busy} onChange={e=>{set(!!e.target.value.trim());status('')}}/></label><p>{u.retain}</p><button type="submit" disabled={!ready||busy}>{busy?u.sending:ready?u.sendNote:state===u.sentNote?u.sentNote:u.emptyNote}</button><p data-shipsite-status="" role="status" aria-live="polite" data-error={state===u.rateNote||state===u.sendFailed}>{state}</p></form>
}
