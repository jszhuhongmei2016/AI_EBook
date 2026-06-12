import type { CreateStoryRequest, NextNodeRequest, Story, StoryNode } from '~/types/story'
import { useAuthStore } from '~/store/useAuthStore'
import { useStoryStore } from '~/store/useStoryStore'

export const useStoryEngine = () => {
  const authStore = useAuthStore()
  const storyStore = useStoryStore()

  // 创建新故事（生成第一个节点）
  const createStory = async (req: CreateStoryRequest): Promise<Story | null> => {
    storyStore.isGenerating = true
    storyStore.error = ''
    try {
      const story = await $fetch<Story>('/api/story/create', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authStore.token}` },
        body: req,
      })
      storyStore.setStory(story)
      if (story.rootNode) {
        storyStore.setCurrentNode(story.rootNode)
      }
      return story
    } catch (e: unknown) {
      storyStore.error = e instanceof Error ? e.message : '创建故事失败，请重试'
      return null
    } finally {
      storyStore.isGenerating = false
    }
  }

  // 根据用户选择生成下一个节点
  const nextNode = async (req: NextNodeRequest): Promise<StoryNode | null> => {
    storyStore.isGenerating = true
    storyStore.error = ''
    try {
      const node = await $fetch<StoryNode>('/api/story/next-node', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authStore.token}` },
        body: req,
      })
      storyStore.setCurrentNode(node)
      return node
    } catch (e: unknown) {
      storyStore.error = e instanceof Error ? e.message : '生成下一段失败，请重试'
      return null
    } finally {
      storyStore.isGenerating = false
    }
  }

  return { createStory, nextNode }
}
