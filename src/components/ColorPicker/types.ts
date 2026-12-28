export const Modes = {
    Hex: 'HEX',
    Rgb: 'RGB',
    Hsb: 'HSB',
} as const;
export type Modes = (typeof Modes)[keyof typeof Modes];
