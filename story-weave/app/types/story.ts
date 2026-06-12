// ===== 插图画风 =====
export const ART_STYLES = {
  watercolor: {
    label: '水彩插画',
    emoji: '🎨',
    prompt: "children's book watercolor illustration, soft brushstrokes, warm pastel colors, dreamy atmosphere",
    default: true,
  },
  ghibli: {
    label: '吉卜力风',
    emoji: '🌿',
    prompt: 'Studio Ghibli inspired illustration, detailed background, magical realism, warm light',
    default: false,
  },
  flatCartoon: {
    label: '扁平卡通',
    emoji: '🎠',
    prompt: 'flat cartoon illustration, bold outlines, vibrant colors, cute character design, vector style',
    default: false,
  },
  oilPastel: {
    label: '油画蜡笔',
    emoji: '🖍️',
    prompt: 'oil pastel illustration, rich texture, expressive strokes, warm earthy tones, artistic',
    default: false,
  },
} as const

export type ArtStyleKey = keyof typeof ART_STYLES

// ===== 故事节点 =====
export interface StoryChoice {
  text: string          // 显示给孩子的选项文字（≤15字）
  direction: string     // AI续写方向提示（内部使用）
  nextNodeId?: string   // 已生成的下一节点 ID（null=未生成）
}

export interface StoryNode {
  id: string
  storyId: string
  parentNodeId?: string
  parentChoice?: string  // 是哪个选项触发了这个节点
  storyText: string      // 故事正文
  sceneDesc: string      // 场景英文描述（用于AI生图）
  illustrationUrl?: string
  choices: StoryChoice[]
  isEnding: boolean
  createdAt: string
}

// ===== 故事发布状态 =====
export type StoryStatus = 'draft' | 'pending' | 'published' | 'rejected'

// ===== 故事可见性 =====
// private - 仅自己可见
// public  - 故事广场可见，他人可读 + 导航已探索分支
// open    - 故事广场可见，登录有 token 的用户可生成新分支
export type StoryVisibility = 'private' | 'public' | 'open'

// ===== 故事 =====
export interface Story {
  id: string
  userId: string
  title: string
  theme: string           // 用户输入的主题，如"小猫迷路了"
  artStyle: ArtStyleKey   // 插图画风，默认 watercolor
  childIds: string[]      // 参与故事的孩子 ID
  children?: ChildProfile[]
  rootNodeId?: string
  rootNode?: StoryNode
  // 发布状态
  status: StoryStatus
  visibility: StoryVisibility
  viewCount: number
  likeCount: number
  publishedAt?: string
  reviewNote?: string     // 审核拒绝时的原因
  createdAt: string
  updatedAt: string
}

// ===== 孩子档案 =====
export interface ChildProfile {
  id: string
  userId: string
  nickname: string         // 大宝 / 二宝 / 自定义
  age?: number
  gender?: 'male' | 'female' | 'other'
  photoUrl?: string
  cartoonAvatarUrl?: string  // 卡通头像 URL（由外貌描述生成，非真实人脸）
  avatarDesc?: string        // 外貌描述，用于 AI 生图，不含真实人脸信息
  isPrivate: boolean         // true=照片不对外暴露
  createdAt: string
}

// ===== API 响应 =====
export interface ApiResult<T = unknown> {
  code: number             // 1=成功 0=失败
  msg: string
  data: T
}

// ===== 故事生成请求 =====
export interface CreateStoryRequest {
  theme: string            // "我想听关于小猫的故事"
  childIds: string[]       // 选择参与的孩子
  artStyle?: ArtStyleKey   // 默认 watercolor
  lang?: 'zh' | 'en'
}

export interface NextNodeRequest {
  storyId: string
  parentNodeId: string
  choiceText: string       // 用户选择的选项文字
  customInput?: string     // 模式C: 用户自由输入
}
