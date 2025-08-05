// example: layout.js or root component
import { Lusitana } from "next/font/google";

export const lusitana = Lusitana({
  subsets: ["latin"],
  weight: ["400", "700"], // or just "400" if you only need regular
});
