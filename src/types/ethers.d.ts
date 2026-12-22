declare module "ethers" {
  export interface Eip1193Provider {
    request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  }

  export class BrowserProvider {
    constructor(ethereum: Eip1193Provider);
    send(method: string, params: unknown[]): Promise<unknown>;
    getBalance(address: string): Promise<bigint>;
  }

  export class Wallet {
    readonly address: string;
    readonly mnemonic: { phrase: string } | null;
    constructor(privateKey: string);
    static createRandom(): Wallet;
    static fromPhrase(phrase: string): Wallet;
  }

  export function formatEther(wei: bigint): string;
  export function isAddress(value: unknown): boolean;
  export function keccak256(data: Uint8Array | string): string;
  export function toUtf8Bytes(str: string): Uint8Array;
}
