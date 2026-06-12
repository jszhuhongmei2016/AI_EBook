/**
 * useTTS — 故事朗读
 *
 * 两种模式：
 *   1. 浏览器原生 SpeechSynthesis（默认，零成本）
 *   2. 服务端 TTS API（可选，音质更好，通过 NUXT_TTS_MODE=api 启用）
 *
 * 用法：
 *   const { speak, stop, isSpeaking, isSupported } = useTTS()
 *   speak('从前有座山...')
 */
export const useTTS = () => {
  const isSpeaking = ref(false)
  const isSupported = ref(false)
  const currentUtterance = ref<SpeechSynthesisUtterance | null>(null)

  // 检测浏览器支持
  onMounted(() => {
    isSupported.value = typeof window !== 'undefined' && 'speechSynthesis' in window
  })

  /**
   * 朗读文字
   * @param text    要朗读的故事文字
   * @param options 可选：语速 / 音调 / 音色名称
   */
  const speak = (text: string, options?: {
    rate?: number    // 语速 0.5-2，默认 0.85（适合儿童）
    pitch?: number   // 音调 0-2，默认 1.1（略高，活泼）
    voice?: string   // 指定音色名称关键词，如"Xiaoxiao"
  }) => {
    if (!isSupported.value) return
    stop() // 先停止上一段

    const utter = new SpeechSynthesisUtterance(text)
    utter.lang  = 'zh-CN'
    utter.rate  = options?.rate  ?? 0.85
    utter.pitch = options?.pitch ?? 1.1

    // 尝试选择指定音色
    if (options?.voice) {
      const voices = speechSynthesis.getVoices()
      const matched = voices.find(v =>
        v.name.toLowerCase().includes(options.voice!.toLowerCase())
      )
      if (matched) utter.voice = matched
    }

    utter.onstart = () => { isSpeaking.value = true }
    utter.onend   = () => { isSpeaking.value = false }
    utter.onerror = () => { isSpeaking.value = false }

    currentUtterance.value = utter
    speechSynthesis.speak(utter)
  }

  /** 停止朗读 */
  const stop = () => {
    if (!isSupported.value) return
    speechSynthesis.cancel()
    isSpeaking.value = false
    currentUtterance.value = null
  }

  /** 暂停 / 继续 */
  const toggle = () => {
    if (!isSupported.value) return
    if (speechSynthesis.paused) {
      speechSynthesis.resume()
      isSpeaking.value = true
    } else {
      speechSynthesis.pause()
      isSpeaking.value = false
    }
  }

  /** 获取可用音色列表（调试用） */
  const getVoices = (): SpeechSynthesisVoice[] => {
    if (!isSupported.value) return []
    return speechSynthesis.getVoices().filter(v => v.lang.startsWith('zh'))
  }

  // 页面卸载时自动停止
  onUnmounted(() => stop())

  return {
    isSpeaking: readonly(isSpeaking),
    isSupported: readonly(isSupported),
    speak,
    stop,
    toggle,
    getVoices,
  }
}
