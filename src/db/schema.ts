import { z } from 'zod';

// ... 保留之前的 CategoryTypeEnum 和 MaterialSchema ...
export const CategoryTypeEnum = z.enum([
  'GLASS_BASE', 'GLASS_COATING', 'SPACER', 'GAS', 'FILM', 'PROCESS', 'EXTRA_FEE', 'SYSTEM_RATE'
]);
export type CategoryType = z.infer<typeof CategoryTypeEnum>;

export const MaterialSchema = z.object({
  id: z.number().optional(),
  categoryId: z.number(),
  name: z.string().min(1, '名称不能为空'),
  spec: z.string().optional(),
  agencyPrice: z.number().default(0),
  guidePrice: z.number().default(0),
  lossRate: z.number().default(1.0),
  unit: z.string().default('㎡'),
});
export type Material = z.infer<typeof MaterialSchema>;

// 历史组合记录模型
export const HistoryRecordSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(1, '方案名称不能为空'), // 用户给组合起的别名
  description: z.string().optional(),        // 自动生成的规格描述，如 "5G+12A+5G"
  itemsJson: z.string(),                     // 组合中所有物料的 JSON 快照
  totalPrice: z.number(),                    // 当时的总价
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export type HistoryRecord = z.infer<typeof HistoryRecordSchema>;