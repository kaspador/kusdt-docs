---
title: Buy kUSDT with a card
description: Pay by card through Stripe, sign once, and kUSDT arrives at your Kaspa address. Who does what, and what Trestly never holds.
---

On the web app's **Buy** page you pay by card (or Apple Pay or Google Pay) and receive kUSDT at your Kaspa address.
You sign once in your Ethereum wallet before paying; everything after the payment happens by itself.

:::caution[Not audited]
The Buy contract was reviewed by the team, with attack rounds on a copy of Ethereum mainnet, but no independent audit
has been done ([Audit status](/security/audit-status/)). Buy only what you can afford to lose.
:::

## Who does what

| Who | What they do | What they cannot do |
|---|---|---|
| **Stripe** | Sells you USDC, takes your card payment, checks your identity, and delivers the USDC to **your own** Ethereum wallet. Stripe is the seller, under its own terms and privacy policy. | Nothing on Kaspa; it only sells you USDC. |
| **Your Ethereum wallet** | Holds the USDC Stripe delivers. You sign one USDC permit (EIP-2612) for exactly that amount. | |
| **The Buy contract** ([`BuyForwarderFactory`](/contracts/buy-forwarder/)) | With your permit, swaps that USDC to USDT and deposits it into the kUSDT vault for **your** Kaspa address. | Send your USDC anywhere else, take more than you signed for, charge more than the fees you signed for, or use your signature after its deadline or twice. It has no owner and no admin: nobody can change it. |
| **Trestly's Buy service** | Checks your signature, then starts the Stripe purchase; sends your signed bridge when the USDC lands and pays the Ethereum gas for it, taking the estimated network fee back in USDC (never more than the maximum you signed); returns a refund to your wallet if the bridge ever makes one. | Take your card payment, hold your USDC or your kUSDT, or change the amount, the recipient or the fees. |
| **The bridge** | Mints kUSDT at your Kaspa address, as for any [deposit](/getting-started/bridge-in/). | |

Trestly never takes your payment and never holds your money: the USDC goes from Stripe to your wallet, and from your
wallet through the contract into the vault.

## What you need

| Item | Why |
|---|---|
| An Ethereum wallet: MetaMask, or a phone wallet through WalletConnect | Stripe delivers the USDC to it, and you sign the permit with it. **No ETH is needed.** |
| Your Kaspa wallet's address (`kaspa:q…`) | Where the kUSDT arrives ([kUSDT Wallet](/getting-started/wallet/) or another Kaspa wallet) |
| A card, and to be where Stripe sells | Stripe's crypto onramp sells to buyers in the European Union and the United States (Stripe itself leaves some places out, Hawaii among them). Buy refuses every place the [Terms of Service](https://trestly.io/terms) list (section 5) and the US territories outside Stripe's onramp. The Buy page says where it is offered. |

A purchase is between 10 and 1 000 US dollars. A wallet has one purchase on its way at a time: starting a new one
while the last is still unpaid replaces it; once one is paid, it finishes first.

## Steps

1. On [trestly.io](https://trestly.io) open **Buy**, choose the amount, and check the Kaspa address (your connected
   Kaspa wallet's, or paste one).
2. Press **Sign and pay**. Your Ethereum wallet asks you to sign a USDC permit. Signing is free and sends nothing.
3. Stripe's payment window opens inside the page. Pay there. Use one email address all the way through.
4. Stripe delivers the USDC to your wallet, and the Buy service sends your bridge. A bar shows the time left, and a
   small dock stays in the corner of every page until the kUSDT arrives. You can close the page: it goes on by itself.

It takes about 18 minutes in all: a couple of minutes for Stripe's delivery, then about 15 for Ethereum to make the
deposit final, as for any bridge from Ethereum.

## What you sign

The permit names:

- **the amount**: exactly the USDC Stripe delivers;
- **the spender**: a deposit address made for your Kaspa address, the largest network fee and the largest bridge fee
  you accept, so the permit can serve only that deposit, within those fees;
- **a deadline**, at most about two hours ahead: after it the signature is useless.

Before your wallet asks you to sign, the Buy page checks what it is about to show you against its own settings: the
USDC contract, the network, the amount, and that the spender is the deposit address the Buy contract makes for your
Kaspa address and those two fees. USDC checks the signature again at the moment the bridge is sent. A signature
someone copied cannot be used for anything else, and a leftover approval is never used.

## Fees

| Fee | To whom | |
|---|---|---|
| Card fee and Stripe's network fee | Stripe | Shown by Stripe before you pay |
| Estimated network fee (Ethereum gas for the bridge) | Trestly's gas wallet, which pays the gas | Taken from the USDC when the bridge is sent: the bridge's gas estimate at that moment's gas price with a 10% margin, never more than the maximum you signed |
| Bridge fee | The vault, as for any [deposit](/protocol/fees/) | Never more than the maximum shown when you signed |

The Buy page shows all of them, and what you get on Kaspa, before you sign: the network fee now and the most it can
be, and the bridge fee now and the most it can be.

The network fee is an estimate made before the bridge is mined, so it usually comes out a little above what the gas
finally costs; the difference stays in the gas wallet and pays the gas of later bridges. The maximum you sign is
higher than today's estimate on purpose, so a small rise in gas before Stripe delivers doesn't stop your bridge. The
bridge-fee maximum is today's bridge fee, rounded up to 10 cents: if the bridge fee rises above it before the USDC
arrives (it rises when the bridge is busy, see [the rising deposit fee](/protocol/fees/#the-rising-deposit-fee)), the
bridge waits for your new signature rather than charge you more.

## If something goes wrong

- **Stripe refuses the payment:** nothing is charged and nothing moves.
- **The bridge can't be sent as you signed it:** your USDC stays in your own wallet, and the Buy page asks you to sign
  again (or you can bridge it yourself on the [Bridge page](/getting-started/bridge-in/), which needs some ETH for
  gas). That happens when:
  - the network fee rose above your maximum, or the bridge fee above the maximum shown;
  - the signature ran out of time before the USDC arrived;
  - you changed the amount in Stripe's window (you then sign for the amount delivered);
  - your wallet signed another USDC permit in the meantime, in another app, which uses up this one.
- **Stripe hasn't delivered yet:** the purchase waits. A payment that completes late (an identity check can take a
  while) is still bridged as long as the signature is valid, even with the page closed.
- **The bridge refunds the deposit:** the vault pays the refund to the deposit address, and the Buy service calls the
  contract's `returnRefund`, which sends it on to your wallet as USDT on Ethereum; the order shows it. Anyone may call
  it; the money can only go to you.

Card refunds and disputes are Stripe's, under Stripe's terms. Once the USDC is in your wallet, the purchase is
complete on Stripe's side.

## Questions

**Why USDC and not KAS?** kUSDT is backed one for one by USDT, so a purchase needs dollars, not a coin whose price
moves. Stripe's crypto onramp sells USDC, BTC, ETH, SOL, XLM and POL; it sells neither USDT nor KAS. USDC is the only
dollar coin among them, so the card buys USDC on Ethereum, the Buy contract swaps it to USDT on Uniswap (one for one,
at most 0.1% less), and that USDT goes into the bridge. Buying KAS and swapping it would add a step, more fees and
price risk.

**Is the kUSDT on Kaspa L1?** Yes. It is minted to your Kaspa address in a normal Kaspa L1 transaction, the same
as any [deposit](/getting-started/bridge-in/).

**How long does it take?** About 18 minutes: a couple of minutes for Stripe to deliver the USDC, then about 15 for
Ethereum to make the deposit final.

**Do I need ETH or KAS?** No. Trestly's gas wallet pays the Ethereum gas and takes the estimate back from the USDC, and the
kUSDT arrives without any KAS from you. To move kUSDT later on Kaspa you need a little KAS, as for any Kaspa
transaction.

**Can I keep the USDC instead?** Once Stripe has delivered it, it is in your own wallet. If the bridge can't be sent
as you signed it, the USDC simply stays there and is yours.

## Addresses

| What | Ethereum |
|---|---|
| Buy contract (`BuyForwarderFactory`) | [`0x9d9D5d596d9157b00317FCa7faCcb885DD3fAa60`](https://etherscan.io/address/0x9d9D5d596d9157b00317FCa7faCcb885DD3fAa60) |
| Trestly's gas wallet (`feeTo`) | [`0xc1f8944a5136BBd7168634FBa9b5DBB07DA9187d`](https://etherscan.io/address/0xc1f8944a5136BBd7168634FBa9b5DBB07DA9187d) |

Never send USDC or USDT to the contract or to a deposit address yourself: anything sent there directly stays there.
Buy only through the Buy page.
