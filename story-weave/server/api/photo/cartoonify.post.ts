/**
 * POST /api/photo/cartoonify
 * 根据孩子年龄和性别，生成二次元奇幻风格头像，存储并返回 key
 * 不使用真实照片，完全由 AI 虚构人物，保护孩子隐私
 */
import { verifyAuth } from '../../utils/verifyAuth'
import { randomUUID } from 'node:crypto'
import { writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'

// ─── 随机参数池（男孩）───
const BOY_ROLES    = ['少年剑士学徒', '天空探险家', '森林守卫少年', '小学者骑士', '星海航行者']
const BOY_OUTFIT   = [
  '深青色双排扣旅行外套配皮质腰带',
  '镶银边的藏蓝色骑士短披风',
  '刺绣花纹的米色宽袖长袍',
  '暗绿色皮质冒险夹克配斜挎包',
  '金边镶嵌的深紫色学者长袍',
]
const BOY_HAT      = [
  '宽檐冒险帽帽沿插着一根彩色羽毛',
  '银色精灵风锁链小头盔',
  '绣有星图图案的圆顶小帽',
  '翻边呢帽帽带上挂着小铜齿轮',
  '头绑深色发带两侧各一撮小发束',
]
const BOY_HAIR     = [
  '乌黑短发微微上翘',
  '棕色蓬松卷发充满活力',
  '银白色直发刘海齐整',
  '栗色中长发随风微飘',
  '深蓝色短发侧边夹着小发卡',
]
const BOY_PROP     = [
  '手持发光的古铜色罗盘',
  '背着装满书卷的圆形小背包',
  '手捧发光的迷你星球仪',
  '腰间同时挂着短剑和羊皮卷地图',
  '握着顶部镶嵌绿色水晶的魔法短杖',
]
const BOY_COLOR    = ['暖金色调', '冷蓝银色调', '深森绿色调', '神秘紫色调', '天空橙色调']

// ─── 随机参数池（女孩）───
const GIRL_ROLES   = ['少女炼药师', '星图绘制者', '月之歌者', '森林档案官', '风之织者']
const GIRL_OUTFIT  = [
  '薰衣草色荷叶边连衣裙腰间系蝴蝶结',
  '米白色金花边刺绣长袍袖口精致',
  '天蓝色旅行斗篷内衬星空纹样',
  '粉绿色精灵短裙配蓬蓬半透明纱裙',
  '深玫红色骑士服肩章镶嵌小宝石',
]
const GIRL_HAT     = [
  '宽檐草帽帽沿缀满小花与丝带',
  '发间别着发光月牙形水晶发卡',
  '精灵尖顶帽上面绣着金色星星',
  '头戴花环缠绕着发光小浆果',
  '扎两个高马尾发绳是大蝴蝶结',
]
const GIRL_HAIR    = [
  '粉棕色长直发两侧各编一条细辫',
  '金色蓬松卷发如云朵般柔软',
  '银色短发刘海整齐耳边夹小花',
  '深紫色双马尾发尾自然卷曲',
  '栗色单马尾发丝随风轻轻飘动',
]
const GIRL_PROP    = [
  '手提装满彩色药水的精巧小提篮',
  '怀抱封面有月亮图案的厚重魔法书',
  '肩上停着一只发着蓝光的迷你精灵',
  '手捧徐徐展开的手绘星图卷轴',
  '腰间挂着小炼金瓶手握细长魔法棒',
]
const GIRL_COLOR   = ['柔粉紫色调', '月光银蓝色调', '翡翠绿色调', '蜜桃金色调', '星空靛紫色调']

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function buildCartoonPrompt(age: number | null, gender: string | null): string {
  const isFemale  = gender === 'female'
  const ageLabel  = age ? `${age}岁` : '小'
  const genderLabel = isFemale ? '女' : '男'

  const role   = pick(isFemale ? GIRL_ROLES   : BOY_ROLES)
  const outfit = pick(isFemale ? GIRL_OUTFIT  : BOY_OUTFIT)
  const hat    = pick(isFemale ? GIRL_HAT     : BOY_HAT)
  const hair   = pick(isFemale ? GIRL_HAIR    : BOY_HAIR)
  const prop   = pick(isFemale ? GIRL_PROP    : BOY_PROP)
  const color  = pick(isFemale ? GIRL_COLOR   : BOY_COLOR)

  return (
    `高质量二维动漫角色插画，${ageLabel}${genderLabel}孩子，身份：${role}，` +
    `服装：${outfit}，帽子/头饰：${hat}，发型：${hair}，手持道具：${prop}，` +
    `整体色彩风格：${color}，` +
    `儿童奇幻绘本风格，融合宫崎骏吉卜力与经典JRPG美术风格，` +
    `灵动有神的大眼睛，温暖亲切的表情，干净精细的线条，` +
    `纯白背景，全身或四分之三侧身人物构图，` +
    `柔和自然的光线，二维插画风格，非写实，无真实人脸，适合儿童的内容。`
  )
}

export default defineEventHandler(async (event) => {
  const userId = await verifyAuth(event)
  const body = await readBody(event)

  const age    = body?.age    != null ? Number(body.age)    : null
  const gender = typeof body?.gender === 'string' ? body.gender : null
  const childId = body?.childId as string | undefined
  // nickname 仅用于文件命名，不传入 prompt（避免隐私）
  const nickname = (body?.nickname as string | undefined)?.trim() ?? 'child'

  if (age !== null && (isNaN(age) || age < 1 || age > 16)) {
    throw createError({ statusCode: 400, message: '年龄须在 1–16 岁之间' })
  }

  const config = useRuntimeConfig()

  // 优先用豆包 ARK；ARK 未配置则降级到 new-api；最后降级到 DiceBear（免费，无需 Key）
  const useArk    = !!config.arkApiKey
  const useNewApi = !useArk && !!(config.newApiBase && config.newApiKey)
  // DiceBear 始终可用，作为最终兜底

  const prompt = buildCartoonPrompt(age, gender)

  let imageUrl: string | null = null

  // ── 第一优先：豆包 ARK ──
  if (useArk) {
    try {
      const resp = await $fetch<{ data?: Array<{ url?: string }> }>(
        'https://ark.cn-beijing.volces.com/api/v3/images/generations',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${config.arkApiKey}`,
          },
          body: {
            model: 'doubao-seedream-5-0-260128',
            prompt,
            n: 1,
            size: '1024x1024',
            response_format: 'url',
            sequential_image_generation: 'disabled',
            watermark: false,
          },
        },
      )
      imageUrl = resp.data?.[0]?.url ?? null
    } catch {
      // ARK 失败，降级到 DiceBear
    }
  }

  // ── 第二优先：new-api 图像生成（仅当已配置且有可用模型时）──
  if (!imageUrl && useNewApi) {
    try {
      const base = (config.newApiBase as string).replace(/\/$/, '')
      const resp = await $fetch<{ data?: Array<{ url?: string }> }>(
        `${base}/v1/images/generations`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${config.newApiKey}`,
          },
          body: {
            model: config.imageModel || 'dall-e-3',
            prompt,
            n: 1,
            size: '1024x1024',
            response_format: 'url',
          },
        },
      )
      imageUrl = resp.data?.[0]?.url ?? null
    } catch {
      // new-api 无图像模型或调用失败，降级到 DiceBear
    }
  }

  // ── 最终兜底：DiceBear（免费，无需 Key，始终可用）──
  if (!imageUrl) {
    const seed = encodeURIComponent(`${childId ?? nickname}-${age ?? 5}`)
    const style = gender === 'female' ? 'lorelei' : 'adventurer'
    imageUrl = `https://api.dicebear.com/9.x/${style}/png?seed=${seed}&size=256&backgroundColor=ffdfbf,ffd5dc,c0aede,d1d4f9,b6e3f4`
  }

  // 存储图像到本地（ARK 临时 URL 会过期，需下载存档）
  const uploadDir = config.uploadDir || './uploads'
  const avatarsDir = join(process.cwd(), uploadDir, 'avatars')
  await mkdir(avatarsDir, { recursive: true })

  const key = `avatars/${userId}_${childId ?? 'tmp'}_${randomUUID()}.png`
  const filePath = join(process.cwd(), uploadDir, key)

  // 下载 ARK 临时 URL 并存本地（临时 URL 会过期）
  const imgResp = await $fetch<ArrayBuffer>(imageUrl, { responseType: 'arrayBuffer' })
  await writeFile(filePath, Buffer.from(imgResp))

  return { key, previewPath: `/uploads/${key}` }
})
