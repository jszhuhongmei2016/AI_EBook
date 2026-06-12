import { defineStore } from 'pinia'
import type { Story, StoryNode } from '~/types/story'

export const useStoryStore = defineStore('story', {
  state: () => ({
    currentStory: null as Story | null,
    currentNode: null as StoryNode | null,
    nodeHistory: [] as StoryNode[],  // 已翻过的节点（用于"上一页"）
    isGenerating: false,
    isGeneratingIllustration: false,
    error: '',
  }),

  getters: {
    canGoBack: (state) => state.nodeHistory.length > 0,
  },

  actions: {
    setStory(story: Story) {
      this.currentStory = story
      this.nodeHistory = []
    },

    setCurrentNode(node: StoryNode) {
      if (this.currentNode) {
        this.nodeHistory.push(this.currentNode)
      }
      this.currentNode = node
    },

    goBack() {
      const prev = this.nodeHistory.pop()
      if (prev) this.currentNode = prev
    },

    reset() {
      this.currentStory = null
      this.currentNode = null
      this.nodeHistory = []
      this.isGenerating = false
      this.error = ''
    },
  },
})
