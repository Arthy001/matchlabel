declare module 'bwip-js' {
  export interface RenderOptions {
    bcid: string;
    text: string;
    scale?: number;
    scaleX?: number;
    scaleY?: number;
    rotate?: 'N' | 'R' | 'L' | 'I';
    padding?: number;
    paddingwidth?: number;
    paddingheight?: number;
    includetext?: boolean;
    textfont?: string;
    textsize?: number;
    textgaps?: number;
    alttext?: string;
    textxalign?: string;
    textyalign?: string;
    textxoffset?: number;
    textyoffset?: number;
    [key: string]: unknown;
  }

  export function toSVG(opts: RenderOptions): string;
  export function toCanvas(canvas: string | HTMLCanvasElement, opts: RenderOptions): HTMLCanvasElement;
  export function toDataURL(opts: RenderOptions): Promise<{ width: number; height: number; uri: string }>;

  interface BwipJsDefault {
    toSVG: typeof toSVG;
    toCanvas: typeof toCanvas;
    toDataURL: typeof toDataURL;
    [key: string]: unknown;
  }

  const bwipjs: BwipJsDefault;
  export default bwipjs;
}
