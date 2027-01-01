import Image from 'next/image'
import { delivery, newFields, oldFields, price, type Shop, type Tap } from './shop'
import s from './phone.module.css'

const srd = (amount: number) => `SRD ${amount.toLocaleString('en-US')}`
const oldSrd = (amount: number) => `SRD ${amount.toLocaleString('de-DE')},00`
const fields: Record<string, { label: string; value: string }> = {
  address: { label: 'Address', value: 'Palmstraat 00, Paramaribo' },
  email: { label: 'Email', value: 'anna@mail.example' },
  password: { label: 'Password', value: '••••••••' },
}
const colours = ['Black', 'Blue', 'Sand'] as const
type Props = { shop: Shop; act?: (action: Tap) => void }
const still = () => {}
/** What we fill in for the visitor is written, not pasted. */
const Typed = ({ id }: { id: string }) => <i className={s.typed}>{fields[id].value}</i>

/** The shop as it is: deliberately poor, it is the subject of the audit. */
export function OldShop({ shop, act = still }: Props) {
  const { screen, notice } = shop
  return (
    <div className={s.old}>
      <p className={s.oldTop}><b>shopplaza</b><span>MENU</span></p>
      {screen === 'product' && <>
        <p className={s.oldPromo}>MEGA DEALS! FREE GIFT! CLICK HERE!</p>
        <div className={s.shot}><Image src="/demo-assets/tech-headphones.jpg" alt="Black headphones" fill sizes="21rem" /><em>-20%!!</em></div>
        <p className={s.oldName}>SKU-88213 NORDA WIRELESS HEADPH...</p>
        <p className={s.oldPrice}>{oldSrd(price)} <s>2.375,00</s></p>
        <p className={s.oldSmall} data-spot="delivery">*excl. delivery, see terms</p>
        <div className={s.oldColours} role="group" aria-label="Colour" data-spot="stock">
          {colours.map((colour) => <button key={colour} type="button" aria-pressed={shop.colour === colour} onClick={() => act({ do: 'colour', colour })}>{colour}</button>)}
        </div>
        <p className={s.oldText}>Experience the ultimate in premium sound with cutting-edge technology for every lifestyle...</p>
        <div className={s.oldBuy} data-spot="chat"><button type="button" onClick={() => act({ do: 'add' })}>Add to cart</button></div>
        {notice !== 'chat' && <button type="button" className={s.bubble} aria-label="Open the chat" onClick={() => act({ do: 'chat' })}><i /><i /><i /></button>}
        {notice === 'chat' && <div className={s.chat} role="group" aria-label="Chat" data-spot="chat"><p>Support-bot <button type="button" aria-label="Close the chat" onClick={() => act({ do: 'close' })}>x</button></p><div>Hi there!! How can I help you today??</div></div>}
      </>}
      {screen === 'account' && <div className={s.oldPage} data-spot="account">
        <p className={s.oldTitle}>LOGIN TO CONTINUE</p>
        <p>You must have an account to place an order.</p>
        <span className={s.oldInput}>Username</span><span className={s.oldInput}>Password</span>
        <span className={s.oldLogin} aria-hidden="true">LOGIN</span>
        <button type="button" className={s.oldLink} onClick={() => act({ do: 'register' })}>New customer? register here</button>
      </div>}
      {screen === 'form' && <div className={s.oldPage}>
        <p className={s.oldTitle}>REGISTRATION FORM</p>
        {oldFields.map((id) => <button key={id} type="button" className={s.oldInput} data-filled={shop.filled.includes(id)} onClick={() => act({ do: 'fill', field: id })}>{shop.filled.includes(id) ? <Typed id={id} /> : `${fields[id].label} *`}</button>)}
        <p className={s.oldSmallPrint}>* = required field. By registering you accept the general terms and the newsletter.</p>
        <button type="button" className={s.oldSubmit} onClick={() => act({ do: 'next' })}>SUBMIT</button>
      </div>}
      {screen === 'total' && <div className={s.oldPage}>
        <p className={s.oldTitle}>ORDER OVERVIEW</p>
        <dl className={s.oldTotal}><div><dt>1x SKU-88213</dt><dd>{oldSrd(price)}</dd></div><div data-spot="delivery" data-new><dt>Delivery costs</dt><dd>{oldSrd(delivery)}</dd></div><div><dt>TOTAL</dt><dd>{oldSrd(price + delivery)}</dd></div></dl>
        <button type="button" className={s.oldSubmit} onClick={() => act({ do: 'order' })}>PLACE ORDER</button>
      </div>}
      {screen === 'done' && <div className={s.oldPage}><p className={s.oldTitle}>ORDER 0000 RECEIVED</p><p>Your order has been received and will be processed. This is an automatic message.</p></div>}
      {notice && notice !== 'chat' && <div className={s.alert} role="group" aria-label="Message" data-spot={notice}>
        <p>{notice === 'stock' ? 'ERROR: SELECTED OPTION OUT OF STOCK' : notice === 'form' ? 'ERROR 422: Password must contain a symbol. Please fill in the form again.' : 'ERROR: required fields are empty'}</p>
        <button type="button" onClick={() => act({ do: 'close' })}>OK</button>
      </div>}
    </div>
  )
}

/** The proposal: the same shop, headphones and price. */
export function NewShop({ shop, act = still }: Props) {
  const total = price + (shop.pickup ? 0 : delivery)
  return (
    <div className={s.new}>
      <p className={s.newTop}><b>ShopPlaza</b><span>{shop.screen === 'product' ? 'Search' : 'Black, 1 pair'}</span></p>
      {shop.screen === 'product' && <>
        <div className={s.shot}><Image src="/demo-assets/tech-headphones.jpg" alt="Black headphones" fill sizes="21rem" /></div>
        <div className={s.newBody}>
          <p className={s.newName}>Norda wireless headphones</p>
          <p className={s.newPrice}>{srd(price)} <s>{srd(2375)}</s></p>
          <p data-spot="delivery">Delivered in Paramaribo tomorrow for SRD {delivery}, or pick it up for free.</p>
          <div className={s.newColours} role="group" aria-label="Colour" data-spot="stock">
            {(['Black', 'Sand'] as const).map((colour) => <button key={colour} type="button" aria-pressed={shop.colour === colour} onClick={() => act({ do: 'colour', colour })}>{colour}</button>)}
            <s>Blue</s>
          </div>
          <p className={s.newSmall}>Blue is back in two weeks</p>
        </div>
        <button type="button" className={s.newBuy} data-spot="chat" onClick={() => act({ do: 'add' })}>Order for {srd(price + delivery)}</button>
      </>}
      {shop.screen === 'checkout' && <div className={s.newBody} data-spot="account">
        <p className={s.newName}>Where should it go?</p>
        <p className={s.newSmall}>No account needed.</p>
        <div className={s.newWay} role="group" aria-label="Delivery">
          <button type="button" aria-pressed={!shop.pickup} onClick={() => act({ do: 'pickup', pickup: false })}>Delivery<span>SRD {delivery}</span></button>
          <button type="button" aria-pressed={shop.pickup} onClick={() => act({ do: 'pickup', pickup: true })}>Pick up<span>Free</span></button>
        </div>
        <div className={s.newFields} data-spot="form">
          {newFields.map((id) => {
            const empty = !shop.filled.includes(id)
            return <button key={id} type="button" className={s.newInput} data-missing={empty && shop.notice === 'empty'} onClick={() => act({ do: 'fill', field: id })}><span>{fields[id].label}</span>{empty ? shop.notice === 'empty' ? 'Still needed' : 'Tap to fill in' : <Typed id={id} />}</button>
          })}
        </div>
        <button type="button" className={s.newBuy} onClick={() => act({ do: 'order' })}>Order, pay at the door<span>{srd(total)} in all</span></button>
      </div>}
      {shop.screen === 'done' && <div className={s.thanks}>
        <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" /><path d="m19 33 9 9 18-20" pathLength="1" /></svg>
        <p className={s.newName}>{shop.pickup ? 'Ready for you tomorrow' : 'With you tomorrow'}</p>
        <p>{srd(total)}, exactly what the button said. You pay {shop.pickup ? 'at the counter' : 'at the door'}.</p>
      </div>}
    </div>
  )
}
