import { z } from 'zod';

// 分类类型定义
export const CategoryTypeEnum = z.enum([
  'GLASS_BASE',    // 玻璃基材 (5G, 6G, 10G...)
  'GLASS_COATING', // 玻璃涂层 (Low-E, 双银, 三银)
  'SPACER',       // 间隔条 (12A, 暖边, 超级暖边)
  'GAS',          // 充气 (氩气)
  'FILM',         // 胶片 (PVB, SGP)
  'PROCESS',      // 加工费 (钢化, 均质, 磨边)
  'EXTRA_FEE',    // 附加费 (制作费, 安装费, 运输费)
  'SYSTEM_RATE'   // 系统费率 (管理费, 利润, 税金)
]);

export type CategoryType = z.infer<typeof CategoryTypeEnum>;

// 物料模型
export const MaterialSchema = z.object({
  id: z.number().optional(),
  categoryId: z.number(),
  name: z.string().min(1, '名称不能为空'),
  spec: z.string().optional(),
  agencyPrice: z.number().default(0), // 代理价
  guidePrice: z.number().default(0),  // 指导价
  lossRate: z.number().default(1.0),  // 损耗系数
  unit: z.string().default('㎡'),
});

export type Material = z.infer<typeof MaterialSchema>;

// 计算组合模型 (用于拖拽设计)
export const CombinationItemSchema = z.object({
  materialId: z.number(),
  quantity: z.number().default(1),
  order: z.number(), // 排序，用于显示组合结构
});

export type CombinationItem = z.infer<typeof CombinationItemSchema>;
