---
title: Open pools
description: Trade kUSDT against any Kaspa KCC-20 token, add liquidity, or open a pool for your own token. Nobody lists or approves a token.
---

On the web app's **Open pools** page anyone can trade kUSDT against a Kaspa KCC-20 token, provide liquidity, or open a
pool for a token of their own. Trestly does not list, review or approve tokens, and nobody can pause or reverse a
pool. The contract is described in [Open pools (PairPool)](/contracts/pair-pool/).

:::caution
Anyone can create a token and a pool for it. A token's name is what its maker wrote; only its covenant ID
identifies it. A token's maker may be able to mint more of it. Trade only what you can afford to lose.
:::

## What you need

- [kUSDT Wallet](/getting-started/wallet/) 1.0.5 or later, which builds and signs open-pool transactions itself, on a network where open pools are configured. Or a supported signing wallet such as KasWare, Kastle or Kaspire, which signs the transactions the page builds.
- kUSDT, and KAS for network fees (about 0.07 to 0.18 KAS a trade, about 0.25 KAS at most for the two transactions of a new pool) and for the deposits your token states carry.

## Trade

1. Choose **Open pools** and select a pool. Check the token's covenant ID, not its name.
2. **Buy** pays kUSDT and gets the token; **Sell** the other way. The page shows what you get and the least it
   will accept (1 % under the quote). If the pool gives less by the time you sign, nothing is sent. Deposits
   and withdrawals are held to the amounts shown in the same way.
3. Approve in your wallet. The fee is 0.50 %, taken in kUSDT.

Each pool has its own address, `/pool/<pool covenant ID>`. Choose a pool and use **Copy pool link** to share it.
Shared in a chat or a post, the link shows the pool's own card: its token's name and image, its price, its price since
it opened and the kUSDT it holds.
The pool ID identifies that pool; the token ID identifies its token. A link works even when the pool is outside
the list of the 200 deepest pools. Older `/pools?pool=<pool covenant ID>` links also work. If a link cannot be
resolved or verified, the page identifies the requested pool and offers **All pools**; it does not open another pool.

To go from KAS to a token, swap KAS for kUSDT on **Swap** first, then buy here.

## Add liquidity

Choose **Deposit**, enter the kUSDT amount, and the page adds the token at the pool's price. You get a
position worth a share of both reserves; it earns 0.45 % of every swap. **Positions** withdraws a position
whole. A position's 2 KAS deposit comes back with it.

## Your positions in Portfolio

**Portfolio** shows indexed open-pool positions for your connected Kaspa wallet. Reading them asks for no signature.
Each position links to its pool and shows estimated kUSDT and token amounts; choose **Positions** on that pool to
manage it. The index can be incomplete, pending positions are marked, and the estimates use the pool's indexed
state rather than a guaranteed withdrawal quote. These positions are excluded from Portfolio's dollar total.
If token decimals are unavailable, the token amount is shown in base units.

## Open a pool

1. On **Open pools**, under **Open a pool**, paste your token's covenant ID. The token must use the standard KCC-20
   program; any other token cannot be put in a pool.
2. Enter how much kUSDT (at least 1) and how many tokens to deposit. Their ratio is the opening price.
3. Approve two transactions: the first makes the pool, the second is your deposit, which opens it. Only your key
   can make that first deposit, so nobody else sets your pool's opening price.

About 4 KAS stays in the pool and its two reserves for good, and the first 0.001 kUSDT worth of shares belongs to
nobody. The pool appears in the list a few seconds after it opens. The list shows the 200 deepest pools; any other is
found by its direct link or by pasting its token's covenant ID under **Open a pool**. A pool for a token that already has one is
allowed: traders see both.

## What the page checks for you

Before a pool is shown, the page proves it is genuine: that it was born empty and alone, with kUSDT as its quote
token and Trestly's fee key. Before your wallet signs, the pool's coin and both reserves are found on a Kaspa
node, and so is every token state you spend. The services that list pools and token balances are only asked
where to look.
