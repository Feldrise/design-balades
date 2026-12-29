declare module 'lcms-wasm' {
  type Handle = number
  interface Lcms {
    cmsOpenProfileFromMem(content: Uint8Array, size: number): Handle
    cmsCreate_sRGBProfile(): Handle
    cmsCreateTransform(from: Handle, fromFormat: number, to: Handle, toFormat: number, intent: number, flags: number): Handle
    cmsDoTransform(transform: Handle, pixels: Uint8Array, count: number): Uint8Array
  }
  export function instantiate(): Promise<Lcms>
  export const TYPE_RGB_8: number
  export const TYPE_CMYK_8: number
  export const INTENT_RELATIVE_COLORIMETRIC: number
}
