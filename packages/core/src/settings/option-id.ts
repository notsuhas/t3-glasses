import { z } from "zod";

export const optionId = z.string().trim().min(1);
