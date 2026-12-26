import {renderCopy} from "./renderCopy"
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {HeroTool,Section} from '../Layout'
import type {NativeRouteProps} from './registry'
import {Scanner} from './Scanner'
import {uiStringsFor} from '@/lib/ui-strings'
export default function HomePage(props:NativeRouteProps){
 const {content}=props,u=uiStringsFor('en')
 return <><SiteHeader {...props}/><main id="main"><HeroTool id="tool" title={content.h1}><Scanner u={u}/></HeroTool>
 {content.sections.map(s=><Section key={s.id} id={s.id} title={s.title}><p>{renderCopy(s.body)}</p></Section>)}
 <Section><a href="#tool">{u.back}</a></Section></main><SiteFooter {...props}/></>
}
