import {renderCopy} from "./renderCopy"
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {HeroTool,Section,Faq} from '../Layout'
import type {NativeRouteProps} from './registry'
import {Scanner} from './Scanner'
import {uiStringsFor} from '@/lib/ui-strings'
export default function HomePage(props:NativeRouteProps){
 const {content}=props,u=uiStringsFor('en')
 return <><SiteHeader {...props}/><main id="main"><HeroTool id="tool" title={content.h1}><Scanner u={u}/></HeroTool>
 {content.sections.map(s=><Section key={s.id} id={s.id} title={s.title}><p>{renderCopy(s.body)}</p>
 {s.items?.map(x=><p key={x.title}><strong>{x.title}</strong> {renderCopy(x.body)}</p>)}
 {s.steps && <ol>{s.steps.map(x=><li key={x.title}><strong>{x.title}</strong> {renderCopy(x.body)}</li>)}</ol>}
 </Section>)}
 {content.faq?.length ? <Section><Faq items={content.faq.map(x=>({question:x.question,answer:renderCopy(x.answer)}))}/></Section>:null}
 <Section><a href="#tool">{u.back}</a></Section></main><SiteFooter {...props}/></>
}
