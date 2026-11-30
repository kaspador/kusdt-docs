---
title: Wallet provider
description: The window.kusdt interface that kUSDT Wallet and other Kaspa wallets (such as KaPay) inject into web pages.
---

:::note[kUSDT Wallet implements it]
kUSDT Wallet (`wallet/extension`) implements this interface. Its mainnet version is in the Chrome Web Store
([Install](/getting-started/wallet/#install)). Its testnet build is at [testnet.trestly.io](https://testnet.trestly.io/downloads/kusdt-wallet-testnet.zip), for testing pages against this interface ([Test on the public testnet](/getting-started/public-testnet/)).
:::

Any Kaspa wallet that builds and signs kUSDT transactions itself can inject `window.kusdt`, an EIP-1193-style object:

```ts
window.kusdt.request({ method, params }): Promise<result>
window.kusdt.on(event, listener)
window.kusdt.info = { name: 'KaPay', icon: 'data:image/png;base64,…', rdns: 'com.kachat.wallet' } // optional
window.kusdt.methods = ['kaspa_requestAccounts', …] // optional: every method the wallet takes (kUSDT Wallet from 1.0.5)
```

The wallet builds every transaction itself, from the WebAssembly transaction builders and the
[coordinator API](/protocol/coordinator-api/) data. It shows the user what the transaction does, signs it and
submits it. **The page never sees a key.**

## Discovery and identity

The web app treats any `window.kusdt` object with a `request` function as a wallet:

- **Initialization events.** Inject `window.kusdt` before the page's scripts run, or announce it with `kusdt#initialized` or `kusdt:announceProvider` (`detail: { info, provider }` in the spirit of EIP-6963, or `detail: info` beside `window.kusdt`). The page also dispatches `kusdt:requestProvider` when looking for a provider.
- **Name and icon (`info`).** Optional `{ name, icon, rdns }` on `window.kusdt.info` or in `kusdt:announceProvider`. `name` is shown in place of "kUSDT Wallet" (for example "Connect KaPay", "Paid in KAS from KaPay"). `icon` must be a `data:image/…` URL (remote URLs are ignored).

## Methods

| Method | Params | Result |
|---|---|---|
| `kaspa_requestAccounts` | none | `[address]`, after the user approves the site |
| `kaspa_getNetwork` | none | `"mainnet"`, `"testnet-10"` or `"simnet"` |
| `kaspa_switchNetwork` | `{network}`: `"testnet-10"`, `"mainnet"` or `"simnet"` | the network the wallet is on afterwards |
| `kusdt_capabilities` | none | `{methods: [...]}` (or `[...]`) of supported methods (optional, public) |
| `kusdt_getBalances` | none | `{kas, kusdt}`, in sompi and base units |
| `kusdt_send` | `{to, amount}` | `{txid}` |
| `kusdt_redeem` | `{chain, address, amount}` | `{txid, redeemIds}` |
| `kusdt_swap` | `{side: "buy" or "sell", amountIn, minOut}` | `{txid, amountOut}` |
| `kusdt_addLiquidity` | `{kasIn, tokensIn}` | `{txid, shares}` |
| `kusdt_removeLiquidity` | `{position}` | `{txid}` |
| `kusdt_pairSwap` | `{pool, side: "buy" or "sell", amountIn, minOut}` | `{txid, amountIn, amountOut, confirmed}` |
| `kusdt_pairAddLiquidity` | `{pool, quoteIn, tokensIn, shares, quoteNeeded, tokensNeeded}` | `{txid, shares, confirmed}` |
| `kusdt_pairRemoveLiquidity` | `{pool, position, quoteOut, tokensOut}` | `{txid, confirmed}` |
| `kusdt_pairOpen` | `{token, quoteIn, tokensIn}` | `{poolId, genesisTxid, openTxid, confirmed, proof}` |
| `kusdt_pairFinish` | `{pool}` | `{poolId, genesisTxid, openTxid, confirmed, proof}` |
| `kusdt_pairFreeEmpty` | `{token}` | `{txid, freed}` |
| `kusdt_pairUnopened` | none | `[{poolId, tokenCovid, quoteIn, tokensIn, at}]`, with no window |
| `kusdt_buyPermitContext` | what a Buy with card permit is for ([below](#buy-with-card-the-usdc-permit)) | `true`; opt-in, sent only to a wallet that lists it |

## Partial support (`kusdt_capabilities`)

A wallet that only implements a subset of methods (for example a mobile wallet like KaPay that swaps and provides liquidity, refuses `kusdt_redeem` and `kusdt_send` with `4200`, and switches networks only in its own settings) should advertise its supported methods so the site can hide or disable unavailable actions upfront:

```ts
// Answer to { method: 'kusdt_capabilities' } (or put `methods` on `window.kusdt.info`):
{
  methods: [
    'kaspa_requestAccounts',
    'kaspa_getNetwork',
    'kusdt_getBalances',
    'kusdt_swap',
    'kusdt_addLiquidity',
    'kusdt_removeLiquidity',
  ]
}
```

- `kusdt_capabilities` should answer any page without opening an approval prompt (like `kaspa_getNetwork`).
- Wallets that do not implement `kusdt_capabilities` (such as kUSDT Wallet, up to 1.0.4) are assumed to support every method above but the open pools' (`kusdt_pair…`, [below](#open-pools)), which a page asks only of a wallet that lists them; if an action call rejects with `4200`, the page marks that action unsupported for the session.
- kUSDT Wallet from 1.0.5 answers `kusdt_capabilities` to any page with `{methods}`: every method it takes, the open pools' among them. The same list is on `window.kusdt.methods`, so a page can read it without a request. It lists the methods the wallet has, not what the wallet's current network offers: on a network without open pools the `kusdt_pair…` methods are answered `4200`.
- If `kaspa_switchNetwork` is omitted from `methods`, the page does not ask the wallet to switch networks and tells the user to switch in the wallet's Settings instead.

Amounts are decimal strings (or safe integers) of the smallest unit. `params` may be the object itself or an
array whose first item is the object. Since run 21, `params` holding more than 4 096 characters, nested more than 4
deep, or holding anything but JSON values is answered `-32602` before it leaves the page.

Only `kaspa_getNetwork` and `kusdt_capabilities` answer any page. Every other method needs a site connected on the wallet's current
network (`kaspa_requestAccounts`); connections are per network. Sending, redeeming, swapping and liquidity (the open pools' too) open the wallet's own window, every time. So does switching the network, unless the wallet is already there or nothing is deployed there.
The window acts on the network the request was asked on, which it names: a request asked before the wallet switched
is refused, and one the window shows is built on that network's node, coordinator and contracts even if the wallet
switches meanwhile (since run 21).

The window's Approve button answers only a second after the window is shown, focused and in view, and that second
starts again on every press of the pointer or of a key, on losing focus or sight, and on the pointer coming in: a
page that keeps its visitor clicking or typing never has it clicked unread. A click the keyboard makes (Enter or
Space on Approve) counts only once Approve has held the focus for that second with no other key pressed (since run
21 round 2, R21-W2-1): Tab, Tab, Enter typed into a page does not approve.

What a server says (the coordinator's error, an EVM RPC's refusal, the coordinator's reason for not paying an address)
is shown as that server's, in quotes, cut to 200 characters and without the characters that reverse how text reads;
the wallet never shows it as its own words (since run 21 round 2, R21-W2-5).

Until the wallet has accepted the current [Terms of Service](/reference/terms/) (since wallet 0.9.20), no site counts
as connected: `kaspa_requestAccounts` opens the wallet's window, which shows the terms first and the request once they
are accepted, and every other method but `kaspa_getNetwork` is answered `4100` with the message "kUSDT Wallet's Terms
of Service have not been accepted yet. Open kUSDT Wallet, read and accept them, then try again."

A locked wallet tells no site its account or balances, and reads nothing for them (since run 21):

- A connected site's `kusdt_getBalances` is answered `4100` with the message "kUSDT Wallet is locked. Unlock it, then
  try again." and `data: { locked: true }`. The site is still connected: a page tells this from "not connected" by
  `data.locked` (window.kusdt's error carries `data`), keeps its connection and says the wallet is locked.
- A connected site's `kaspa_requestAccounts` opens the wallet's window, which asks for the password and then answers
  the account the site already has, with no new approval.
- When the wallet is unlocked, each connected site's tab hears `accountsChanged` with its account, so a page picks it up
  without a click.

The other methods are answered as before; a signing request opens the wallet's window, which asks for the password
first.

Each site's requests wait in a queue of that site's own and are answered in the order sent, so one site sending
many requests never holds up another. A site, and a tab, has at most 8 requests waiting at a time: one more is
answered `-32002` at once, and so is a request that waited 45 s for the site's earlier ones. `kusdt_getBalances`
asked again within a second gets the same answer as the one before, and one the wallet can't read within 30 s is
answered `-32603` (try again). It is read on the network the site was checked against, whatever the wallet switches
to meanwhile (since run 21). A request from a tab that closed is dropped, and so is one from a page that navigated
away. Since run 21 that holds for the request the wallet's window is open for as well: the window closes and the site
hears `4001`. The window holds a request for at most 5 minutes: after that the next site's request takes its place
(the first site hears `4001`), and the window can no longer approve it.

## Switching the network

A page made for one network asks the wallet to move there:

```ts
const now = await window.kusdt.request({ method: 'kaspa_switchNetwork', params: { network: 'simnet' } });
// 'simnet' once the user approved
```

- **Already there**: the wallet answers the network at once, with no window.
- **Otherwise** it opens its "Switch network" window, naming the site and both networks (for example
  Mainnet → Local). Nothing changes unless the user approves there.
- **Approved**: the wallet switches, and the site **stays connected** on the new network, with the wallet's
  account there, so the page needs no new connection prompt. Every tab then hears `networkChanged` (the new
  network) and `accountsChanged` (the site's account there, or `[]` for a site not connected there), exactly as
  when the user switches in the wallet itself.
- Only the wallet's three presets can be asked for. A page can't add a network, and the wallet never takes a
  deployment from a page.

| Code | Meaning |
|---|---|
| `4100` | The site isn't connected on the wallet's current network: connect first |
| `4001` | The user rejected the switch, or closed the window |
| `4200` | Nothing is deployed on that network in this wallet (Mainnet today); the message says so |
| `-32002` | Another site's request is open in the wallet's window (for at most 5 minutes), the site, or its browser tab under any of its names, was declined three times in two minutes and waits a minute (another tab is not held), or the site already has 8 requests waiting (try again) |
| `-32602` | Malformed params, or a name that isn't one of the presets. A wallet without `kaspa_switchNetwork` answers the same, so a page reads it as "switch in the wallet's own settings" |

## The pool

`kusdt_swap`, `kusdt_addLiquidity` and `kusdt_removeLiquidity` are built on the pool's newest verified state
([KasPool](/contracts/kaspool/)):

- **A paused pool** takes no swaps and no new liquidity: the window says so and Approve stays off. Removing
  liquidity stays open.
- **The circuit breaker**: a sell that would take more KAS out of the pool than its window still allows is
  refused before anything is built. The window shows what sells may still take out, roughly when the window
  reopens, and the largest sell that fits.
- **No silent worse price**: if the pool moves before the transaction lands, the wallet quotes again. It goes
  ahead on its own only if the new quote is at least the one the user approved; for less it sends nothing and
  shows the new numbers for the user to approve again. `minOut` stays the hard floor. A withdrawal is judged by its
  value instead: it goes ahead if it is worth at least 99 % of the approved value at the approved price and neither
  side is more than 10 % below the approved amounts, and asks again otherwise.
- **A buy shows the KAS its kUSDT keeps**: the kUSDT bought sits in a token coin of its own, which carries the
  deployment's token value (1.5 KAS) besides what is paid. The window shows it as "Kept in your token", as the Swap
  screen does (since run 21, R21-WALLET-2): it stays the user's, and goes with that kUSDT when it is sent on. A sale of
  a part of a kUSDT coin, and every deposit, leave a change coin that keeps the same 1.5 KAS: shown as "Kept in your
  token (change)", with how much of it comes from your KAS when the coin spent carried less (R21-W2-3).
- **A deposit puts in at most what the window showed**: the window shows the site's `kasIn` and `tokensIn`
  trimmed to the pool's ratio (only what the shares need; the rest stays in the wallet), and those shown amounts
  are what the wallet deposits. If the pool moved first, they buy fewer shares, so the wallet asks again; it never
  puts in more of either side than shown (since run 20, PUB20-1). A pool that moved more than 5 % off the shown
  amounts' ratio is refused, and the site can ask again.
- **The network fee is shown and held** (since round 15): the window shows about what the transaction pays the
  network, at the feerate the wallet's Kaspa node names then (80 000 grams at that feerate, above what a swap or a
  deposit measures), and warns when that is more than a tenth of the KAS it moves. Should the node name a feerate
  more than half as much again by the time the transaction is built, nothing is sent and the request fails with
  that reason. The Swap and Pool screens show and hold the same figure. Since run 21 (Daybreak [9]) so are the
  merges a sale or a deposit may need first, when the kUSDT is spread over more states than one transaction takes:
  each is held to that feerate before it is signed, so a node naming more stops the request before any merge goes
  out.
- **What went out is said**: merges go out before the request's own transaction, and each is put in Activity. If
  the request then stops (the pool moved, or the node's feerate rose for the last transaction), the window says how
  many merges went out and that they only joined the user's own kUSDT, which is still theirs; it never says that
  nothing was sent. The site gets the same words in the error.

## Open pools

Since kUSDT Wallet 1.0.5. Open pools are constant-product pools of kUSDT against any standard KCC-20 token, which
anyone opens ([Terms of Service](/reference/terms/), section 14). The methods follow the rule of every other one: the
page names the action, and the wallet does the rest.

- **The wallet reads the pool itself.** It asks its own pools index for the pool and believes none of the answer: the
  pool is proven genuine from its covenant ID (the genesis made one empty pool, of the wallet's own kUSDT and fee key,
  and nothing else), and its three coins are found on the wallet's own Kaspa node. A pool that is not genuine is
  refused in the window and nothing is signed. The pools index, the token indexer and the fee key are built into the
  wallet per network: a page cannot name them, and neither can a stored network edit.
- **The window shows the wallet's own numbers**: the token's covenant ID in full, the name and ticker its maker
  claims (each alone in a row of its own under a label that says it is a claim, with no quotation mark of the
  wallet's around it and every quotation mark, apostrophe and prime of its own taken out, marked as a claim that
  nobody verified, and never used to name an amount), that the pool was checked,
  what goes out and what comes in by the wallet's fresh quote, the pool fee (0.50 %: 0.45 % to liquidity providers,
  0.05 % to Trestly), about what the network fee is, and how much of the wallet's own KAS goes into the coins the
  request leaves it (a token coin carries 1.5 KAS and a position 2 KAS, whatever the coin spent carried). Above them
  it says that anyone can make a token and a pool, that nobody reviewed this one, and that only the covenant ID
  identifies the token.
- **A token's decimals are a claim too.** Every amount of the token is shown at the decimals its maker claims, with
  the exact base units beside it, and what the wallet gives of the token (a sale, a deposit, a first deposit) with
  the share of the wallet's holding that it is ("all of this token in your wallet", "about 37 %"). A first deposit
  shows its price in base units of both sides as well. None of those figures depends on the decimals claimed.
  The share is what the wallet finds on its own node, so a request that gives the token is approved only on a
  holding the wallet could read and that holds the amount: otherwise Approve stays off. The holding is read again
  when Approve is clicked, and nothing is sent if the share shown no longer holds (the amount is now all of the
  holding, or more than it, where it was a part; or the holding differs by more than 1 %).
- **What the page sends only bounds it.** Numbers a page says it showed are never shown as the wallet's and never
  raise what the wallet puts in.

`pool` and `token` are covenant IDs: 64 hex characters (upper case is taken and lowered). Amounts are positive whole
numbers of base units from 1 to 2⁶¹ - 1 (2305843009213693951, the most the pools' arithmetic takes; the other
methods stop at 10¹⁸), as decimal strings or safe integers: kUSDT has 6 decimals, a token has its own.
Answers carry amounts as decimal strings.

| Method | What the wallet does | Result |
|---|---|---|
| `kusdt_pairSwap` `{pool, side, amountIn, minOut}` | `buy`: pays at most `amountIn` kUSDT for at least `minOut` of the pool's token. `sell`: sells `amountIn` of the token for at least `minOut` kUSDT | `{txid, amountIn, amountOut, confirmed}`. For a buy, `amountIn` is the kUSDT actually paid (only what the tokens cost; the rest stays in the wallet) and `amountOut` the tokens. For a sale, `amountIn` is the tokens sold and `amountOut` the kUSDT |
| `kusdt_pairAddLiquidity` `{pool, quoteIn, tokensIn, shares, quoteNeeded, tokensNeeded}` | Adds at most `quoteIn` kUSDT and `tokensIn` tokens: only what the shares need, at the pool's ratio. `shares`, `quoteNeeded` and `tokensNeeded` are what the page showed for it | `{txid, shares, confirmed}` |
| `kusdt_pairRemoveLiquidity` `{pool, position, quoteOut, tokensOut}` | Withdraws the whole position `"txid:index"` (lower-case hex), which must be this wallet's and in `pool`. `quoteOut` and `tokensOut` are what the page showed for it; one of the two may be `"0"` | `{txid, confirmed}` |
| `kusdt_pairOpen` `{token, quoteIn, tokensIn}` | Makes a new pool for `token` and opens it with `quoteIn` kUSDT (at least 1 kUSDT) and `tokensIn` tokens: two transactions | `{poolId, genesisTxid, openTxid, confirmed, proof}` |
| `kusdt_pairFinish` `{pool}` | Makes the first deposit into a pool this wallet made and never opened, with the amounts chosen when it was made | The same as `kusdt_pairOpen` |
| `kusdt_pairFreeEmpty` `{token}` | Frees the KAS of up to two of the wallet's empty states of `token` (a sale of a whole state leaves one), those that carry the most KAS, in one transfer to itself. The window shows what comes back for the states joined this time. When nothing would come back (they carry no more KAS than the 1.5 KAS the one state left must hold, and the fee), Approve stays off and nothing is sent | `{txid, freed}`: `freed` in sompi, after the network fee; always above zero |
| `kusdt_pairUnopened` | Nothing is sent and no window opens | `[{poolId, tokenCovid, quoteIn, tokensIn, at}]`: the pools this wallet's key made on the current network and never opened (`at` in milliseconds) |

`confirmed` is `true` when the wallet's node showed the transaction accepted while the wallet waited, `false` when
it was sent and not seen accepted yet. `proof` is what proves a new pool to the pools index, should the index not list
it by itself: the pool's ID, its genesis, its state and where its coins and the first position are, all as strings
and small integers. A page hands it to the index (`POST /pair-claims`), which checks all of it.

How each one is held:

- **A swap never goes below `minOut`.** The window shows the wallet's quote. If the pool gives less than `minOut`
  when the window opens, Approve stays off. If the pool moves before the swap goes in, the wallet goes ahead on its
  own only for at least the quote the window showed; for less, and still at least `minOut`, it sends nothing and
  shows the new numbers for the user to approve again; below `minOut` the request fails.
- **A deposit** puts in at most what the window showed of either side. It is sent only if it still gives at least
  99 % of the shares, and takes at least 99 % of each amount, both of what the page showed (`shares`,
  `quoteNeeded`, `tokensNeeded`) and of what the window showed. Otherwise nothing is sent and the request fails.
  A page whose figures are more than 1 % above the pool's when the window opens finds Approve off.
- **A withdrawal** is sent only if it gives at least 99 % of each amount, both of what the page showed (`quoteOut`,
  `tokensOut`) and of what the window showed.
- **A new pool** is two transactions: the pool's genesis, then the first deposit, which sets the price. The window
  says so, shows the price the two amounts set, and that about 4 KAS stays in the pool and its reserves for good.
  The first deposit is built before the genesis is sent, so a wallet that could not pay for it sends nothing; nor is
  the genesis sent when that deposit would give its change to the network (see the network fee below). The
  wallet waits for the genesis to be in a block before it sends the deposit. It remembers the pool before the
  genesis goes out (in its own storage, per network and key), and reads the record back: if it is not there, the
  genesis is not sent. If the deposit then does not go out, the error says the
  pool can be finished later, `kusdt_pairUnopened` lists it, and `kusdt_pairFinish` makes its first deposit. What the
  wallet remembers is not trusted when it is used: the pool is proven genuine again and found on the node first.
  The record is dropped once the deposit is seen accepted (`confirmed: true`). After `confirmed: false` it stays, and
  `kusdt_pairUnopened` keeps listing the pool, until the wallet next opens an open pools window more than ten minutes
  after the pool was made and finds it no longer on the chain as it was made (opened, or never made). The window of
  a `kusdt_pairFinish` looks for the pool on the node as it was made when it opens: for a pool that is not there and
  was made more than ten minutes ago it says so, forgets the record and keeps Approve off (the page hears only the
  user's rejection); for one made more recently it says the node does not show the pool yet, keeps the record, and
  an approval fails with "This pool is not on the chain as it was made" if the pool is still not there. The wallet
  keeps at most 20 such records per network and key and never drops one for a newer one: with 20, the window of
  `kusdt_pairOpen` says so and Approve stays off.
- **Merges first.** A swap, a deposit and a first deposit each spend one coin of kUSDT and one of the token. When
  no single coin holds enough, the wallet joins coins first, in extra transactions. Each goes in the wallet's
  Activity, and an error after them says how many went out.
- **The network fee is shown as an estimate, and its rate is held.** The window shows about what the request's
  transactions pay at the feerate the wallet's node names then, as a range measured for each kind. At 100 sompi a
  gram: a swap 0.07 to 0.155 KAS, a deposit 0.08 to 0.175 KAS, a withdrawal 0.065 to 0.155 KAS, a first deposit
  0.07 to 0.175 KAS, a new pool's two transactions together 0.074 to 0.241 KAS, a merge or a freeing 0.017 to
  0.03 KAS. Within a range the fee is higher the larger the KAS coin that pays. As for the
  KAS pool's requests, the wallet builds nothing when the node's feerate is more than half as much again as the one
  its window showed: the request fails and names both rates. Nor does it send a transaction that would give the
  network more than 0.05 KAS of change too small to keep (under 0.2 KAS) on top of the fee its size needs: with too
  little KAS in the wallet for the change to come back, the request fails and says so. It sends none that would pay
  more than 3 KAS.
- **Not seen accepted yet.** The request's own transaction is listed in the wallet's Activity as "Not confirmed
  yet" as soon as the node took it, while the wallet still waits for its outcome (up to half a minute; a minute and a
  half for a first deposit), so a window closed in that time leaves it there. One answered with `confirmed: false`
  stays so and is looked at again whenever the wallet refreshes, as a KAS pool transaction is: it then reads as
  done, or as "Did not go through" when another transaction took the pool first. A try that lost the race for the
  pool before the wallet tried again reads as "Did not go through" at once.

| Code | Meaning |
|---|---|
| `4100` | The site isn't connected on the wallet's current network, or the Terms of Service are not accepted. For `kusdt_pairUnopened` with `data: { locked: true }`: the wallet is locked (as for `kusdt_getBalances`) |
| `4001` | The user rejected the request, or closed the window. Also what the page hears when the window could not offer the request at all and the user closed it: the pool is not genuine, the position is not this wallet's, the pool is not one this wallet remembers making, or the pool no longer gives what the page set or showed. The window says which, and Approve stays off |
| `4200` | Open pools are not set up on the wallet's current network (Testnet and Local today). The message is "Open pools are not set up on Testnet." |
| `-32002` | Busy, as for every other request |
| `-32602` | Malformed params: a `pool` or `token` that is not 64 hex characters, an amount that is not a whole number from 1 to 2⁶¹ - 1, a `side` other than `"buy"` or `"sell"`, a `position` that is not `"txid:index"`, or both of a withdrawal's amounts `"0"`. The message names what the method takes. A wallet before 1.0.5 answers every `kusdt_pair…` method the same |
| `-32603` | Approved, and the wallet could not do it, in the message's words: the pool moved below what the page set or showed, not enough kUSDT, tokens or KAS, the wallet's holding of the token is no longer the one the window showed, the node's feerate rose above what the window showed allows, a transaction would give its change to the network, the pool is not on the chain as it was made, the pools index answered in a form the wallet does not understand, the node refused the transaction. "Closed while sending" and "may have been sent" mean a transaction may have gone out: for `kusdt_pairOpen`, ask `kusdt_pairUnopened` before trying again |

## Events

| Event | When |
|---|---|
| `accountsChanged` | The wallet's accounts change, a switch leaves the site connected with its account on the new network, or the wallet is unlocked (each connected site hears its account) |
| `networkChanged` | The wallet's network changes, from its own settings or an approved `kaspa_switchNetwork` |

Each event goes only to pages of the site it was meant for: a tab that has moved to another site by the time the
event arrives does not hear it (since run 21).

## The EVM side

Deposits happen on Ethereum or BNB Chain, so a page uses the user's EVM wallet for them (EIP-1193, EIP-6963 or
WalletConnect). The extension also offers one.

## Buy with card: the USDC permit

On trestly.io/buy the buyer signs one USDC permit (EIP-2612) in their EVM wallet: `Permit(owner, spender, value, nonce,
deadline)` on USDC's own domain. Its **spender is a deposit address**, not a fixed one. The `BuyForwarderFactory` makes
it, with CREATE2, for the buyer's Kaspa key and two fee caps. That address can only:
- swap exactly the permitted USDC to USDT;
- deposit it into the vault for that Kaspa key;
- keep the network fee at most the first cap and the bridge fee at most the second.

A permit to any other address could let that address take the USDC.

The permit's five fields cannot carry the Kaspa key or the caps. So a wallet that sees only the permit cannot tell a
deposit address from any other address. The site checks the spender before asking, against the factory over its own
RPC. It also tells a wallet that asks for it what the permit is for.

### `kusdt_buyPermitContext` (opt-in)

A wallet that lists `kusdt_buyPermitContext` in its capabilities gets it from the site just before the site asks the
user's EVM wallet for the signature. The EVM wallet may be the same wallet or another one. A wallet that lists nothing
is never sent it.

`params` (amounts are decimal strings; USDC and vault units both have 6 decimals):

| Field | Meaning |
|---|---|
| `chainId`, `usdc`, `factory` | The chain, USDC (the permit's verifying contract) and the BuyForwarderFactory |
| `owner`, `spender`, `value`, `nonce`, `deadline` | The permit's own fields, as they will be signed (`deadline` in seconds) |
| `kaspaAddress`, `ownerScheme`, `kaspaOwner` | Where the kUSDT is minted: the address, its owner scheme (`0`: a Schnorr key) and its 32-byte key (hex) |
| `maxFee`, `maxDepositFee` | The caps the deposit address is made for: the network fee (USDC units) and the bridge fee (vault units) |
| `networkFeeNow`, `bridgeFeeNow` | Both fees as they are now, at most the caps |

Answer `true` at once, without opening a window. The site waits at most 3 seconds for the answer, then goes on to the
signing whatever the answer is. Refusing or failing changes nothing for the site.

**Trust none of it until it checks out.** A page that is not trestly.io can send any context. A wallet that takes it:

1. Recomputes the deposit address from `ownerScheme`, `kaspaOwner`, `maxFee` and `maxDepositFee`, using its own copy of
   the factory's address (below), never the page's. When the signing request comes (`eth_signTypedData_v4`, primary
   type `Permit`, on USDC's domain for that chain), it compares the result with the permit's `spender`.
2. Checks that the permit is the one described: the same `owner`, `value`, `nonce` and `deadline`, and a deadline
   within two hours.
3. Checks that `kaspaAddress` is the user's own Kaspa address, and that `kaspaOwner` and `ownerScheme` are that
   address's. If it is another address, the wallet says so plainly before the user signs.
4. Shows the purchase in plain words, with the fee caps and not only the fees now. For example: "Trestly Buy: 52.25
   USDC becomes kUSDT for kaspa:qq…ab12 (your address). Network fee at most 0.30 USDC, bridge fee at most 0.10 USDC.
   Valid until 12:30."
5. Warns loudly when the spender does not check out, or when a USDC permit arrives with no context. A user cannot tell
   a deposit address from an attacker's address by looking at it.

### The deposit address

```
salt    = keccak256(abi.encode(uint8 ownerScheme, bytes32 kaspaOwner, uint256 maxFee, uint256 maxDepositFee))
spender = last 20 bytes of keccak256(0xff ‖ factory ‖ salt ‖ initCodeHash)
```

| | Ethereum mainnet |
|---|---|
| `factory` (BuyForwarderFactory) | `0x9d9D5d596d9157b00317FCa7faCcb885DD3fAa60` |
| `initCodeHash` (keccak256 of the BuyForwarder's creation code) | `0x495b0693b0af539a5471f31f04e03c7d8c805ef83ced67db7d8eedbacfa6485e` |
| USDC | `0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48` |

The factory gives the same answer itself: `forwarderOf(uint8 ownerScheme, bytes32 owner, uint256 maxFee, uint256
maxDepositFee)` is a view. Check a local implementation against it once. Example: `ownerScheme` 0, `kaspaOwner`
`0x36e5ab0b96755f203367f3b0a75f4ad70e672232325fa48337a16f83ad38420c`, `maxFee` 300000 and `maxDepositFee` 100000 give
`0x47067D6c2FBa696b5c2e7FcD4E8eAa2c0Dd99bb9`. On another network, ask that network's factory.
