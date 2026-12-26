import {Brand,Header,Footer} from '../Layout'
import type {NativeRouteProps} from '../native/registry'
import {uiStringsFor} from '@/lib/ui-strings'
const u=uiStringsFor('en')
export function SiteHeader({config,route}:NativeRouteProps){return <><a href="#main" className="skip">{u.skip}</a><Header menuLabel={u.menu} brand={<Brand name={u.brand} logo={config.brandLogo}/>} links={config.nav.map(a=><a key={a.href} href={a.href} aria-current={route.path===a.href?'page':undefined}>{a.label}</a>)}/></>}
export function SiteFooter({config}:NativeRouteProps){return <Footer smallprint={<>{config.footerNote} <a href="https://shipsite.ai/">{u.credit}</a></>}>{config.footerGroups?.map(g=><div className="footgroup" key={g.title}><strong>{g.title}</strong>{g.links.map(a=><a key={a.href} href={a.href}>{a.label}</a>)}</div>)}</Footer>}
