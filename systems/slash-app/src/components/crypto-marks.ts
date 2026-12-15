// The crypto marks Crypto icon draws: the networks and tokens Slash pays on, from @web3icons/core's
// branded and mono sets (MIT, https://web3icons.io). Each import is one SVG as a string, so the runtime
// carries only these. To add one, import its file from @web3icons/core/svgs/{networks,tokens}/branded/
// and /mono/, and list it here.
import arbitrum from "@web3icons/core/svgs/networks/branded/arbitrum-one.svg.js";
import aptos from "@web3icons/core/svgs/networks/branded/aptos.svg.js";
import avalanche from "@web3icons/core/svgs/networks/branded/avalanche.svg.js";
import base from "@web3icons/core/svgs/networks/branded/base.svg.js";
import bitcoin from "@web3icons/core/svgs/networks/branded/bitcoin.svg.js";
import celo from "@web3icons/core/svgs/networks/branded/celo.svg.js";
import ethereum from "@web3icons/core/svgs/networks/branded/ethereum.svg.js";
import hyperevm from "@web3icons/core/svgs/networks/branded/hyper-evm.svg.js";
import optimism from "@web3icons/core/svgs/networks/branded/optimism.svg.js";
import plasma from "@web3icons/core/svgs/networks/branded/plasma.svg.js";
import polygon from "@web3icons/core/svgs/networks/branded/polygon.svg.js";
import solana from "@web3icons/core/svgs/networks/branded/solana.svg.js";
import stellar from "@web3icons/core/svgs/networks/branded/stellar.svg.js";
import sui from "@web3icons/core/svgs/networks/branded/sui.svg.js";
import tempo from "@web3icons/core/svgs/networks/branded/tempo.svg.js";
import tron from "@web3icons/core/svgs/networks/branded/tron.svg.js";
import btc from "@web3icons/core/svgs/tokens/branded/BTC.svg.js";
import dai from "@web3icons/core/svgs/tokens/branded/DAI.svg.js";
import eth from "@web3icons/core/svgs/tokens/branded/ETH.svg.js";
import eurc from "@web3icons/core/svgs/tokens/branded/EURC.svg.js";
import pyusd from "@web3icons/core/svgs/tokens/branded/PYUSD.svg.js";
import sol from "@web3icons/core/svgs/tokens/branded/SOL.svg.js";
import usdc from "@web3icons/core/svgs/tokens/branded/USDC.svg.js";
import usdt from "@web3icons/core/svgs/tokens/branded/USDT.svg.js";

import arbitrumMono from "@web3icons/core/svgs/networks/mono/arbitrum-one.svg.js";
import aptosMono from "@web3icons/core/svgs/networks/mono/aptos.svg.js";
import avalancheMono from "@web3icons/core/svgs/networks/mono/avalanche.svg.js";
import baseMono from "@web3icons/core/svgs/networks/mono/base.svg.js";
import bitcoinMono from "@web3icons/core/svgs/networks/mono/bitcoin.svg.js";
import celoMono from "@web3icons/core/svgs/networks/mono/celo.svg.js";
import ethereumMono from "@web3icons/core/svgs/networks/mono/ethereum.svg.js";
import hyperevmMono from "@web3icons/core/svgs/networks/mono/hyper-evm.svg.js";
import optimismMono from "@web3icons/core/svgs/networks/mono/optimism.svg.js";
import plasmaMono from "@web3icons/core/svgs/networks/mono/plasma.svg.js";
import polygonMono from "@web3icons/core/svgs/networks/mono/polygon.svg.js";
import solanaMono from "@web3icons/core/svgs/networks/mono/solana.svg.js";
import stellarMono from "@web3icons/core/svgs/networks/mono/stellar.svg.js";
import suiMono from "@web3icons/core/svgs/networks/mono/sui.svg.js";
import tempoMono from "@web3icons/core/svgs/networks/mono/tempo.svg.js";
import tronMono from "@web3icons/core/svgs/networks/mono/tron.svg.js";
import btcMono from "@web3icons/core/svgs/tokens/mono/BTC.svg.js";
import daiMono from "@web3icons/core/svgs/tokens/mono/DAI.svg.js";
import ethMono from "@web3icons/core/svgs/tokens/mono/ETH.svg.js";
import eurcMono from "@web3icons/core/svgs/tokens/mono/EURC.svg.js";
import pyusdMono from "@web3icons/core/svgs/tokens/mono/PYUSD.svg.js";
import solMono from "@web3icons/core/svgs/tokens/mono/SOL.svg.js";
import usdcMono from "@web3icons/core/svgs/tokens/mono/USDC.svg.js";
import usdtMono from "@web3icons/core/svgs/tokens/mono/USDT.svg.js";

/** A mark in two forms: its brand colors, and one shape in currentColor, for a system color. */
type Mark = { label: string; kind: "network" | "token"; svg: string; mono: string };
// The mono set draws in white; currentColor lets a mark take the text color around it.
const tint = (svg: string) => svg.replace(/fill="#fff"/g, 'fill="currentColor"');
const network = (label: string, svg: string, mono: string): Mark => ({ label, kind: "network", svg, mono: tint(mono) });
const token = (label: string, svg: string, mono: string): Mark => ({ label, kind: "token", svg, mono: tint(mono) });

export const CRYPTO_MARKS = {
  ethereum: network("Ethereum", ethereum, ethereumMono),
  base: network("Base", base, baseMono),
  arbitrum: network("Arbitrum", arbitrum, arbitrumMono),
  polygon: network("Polygon", polygon, polygonMono),
  solana: network("Solana", solana, solanaMono),
  optimism: network("Optimism", optimism, optimismMono),
  avalanche: network("Avalanche", avalanche, avalancheMono),
  tron: network("Tron", tron, tronMono),
  stellar: network("Stellar", stellar, stellarMono),
  aptos: network("Aptos", aptos, aptosMono),
  sui: network("Sui", sui, suiMono),
  celo: network("Celo", celo, celoMono),
  hyperevm: network("HyperEVM", hyperevm, hyperevmMono),
  plasma: network("Plasma", plasma, plasmaMono),
  tempo: network("Tempo", tempo, tempoMono),
  bitcoin: network("Bitcoin", bitcoin, bitcoinMono),
  usdc: token("USDC", usdc, usdcMono),
  usdt: token("USDT", usdt, usdtMono),
  eurc: token("EURC", eurc, eurcMono),
  pyusd: token("PYUSD", pyusd, pyusdMono),
  dai: token("DAI", dai, daiMono),
  eth: token("ETH", eth, ethMono),
  btc: token("BTC", btc, btcMono),
  sol: token("SOL", sol, solMono),
} satisfies Record<string, Mark>;

/** A mark's viewBox and the markup inside its <svg>. */
export function markParts(svg: string) {
  return {
    viewBox: svg.match(/viewBox="([^"]+)"/)?.[1] ?? "0 0 24 24",
    markup: svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, ""),
  };
}
