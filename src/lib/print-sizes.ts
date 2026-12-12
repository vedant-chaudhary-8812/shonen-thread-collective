export const PRINT_SIZES = ["Small", "Medium", "Full shirt"] as const;
export type PrintSize = (typeof PRINT_SIZES)[number];
export const COLLECTION_PRINT_SIZES = ["Small", "Medium"] as const satisfies readonly PrintSize[];

export const PRINT_LAYOUTS: Record<PrintSize, string> = {
  Small: "absolute left-[38%] top-[30%] h-[25%] w-[24%] object-contain",
  Medium: "absolute left-[34%] top-[23%] h-[48%] w-[32%] object-cover",
  "Full shirt": "h-full w-full object-cover",
};
