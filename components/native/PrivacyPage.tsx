import {renderCopy} from "./renderCopy"
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section} from '../Layout'
import type {NativeRouteProps} from './registry'
import {uiStringsFor} from '@/lib/ui-strings'

export default function PrivacyPage(props:NativeRouteProps){
 const {content}=props,u=uiStringsFor('en')
 return <><SiteHeader {...props}/><main id="main" className="reader Privacy"><Section><h1>{content.h1}</h1><p>{renderCopy(content.heroText)}</p>
<nav>{content.sections.map(s=><a key={s.id} href={"#"+s.id}>{s.title}</a>)}</nav>
</Section>
{content.sections.map(s=><Section key={s.id} id={s.id} title={s.title}><p>{renderCopy(s.body)}</p></Section>)}
<Section><a href="/">{u.brand}</a></Section></main><SiteFooter {...props}/></>
}
