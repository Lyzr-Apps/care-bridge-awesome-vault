'use client'

import { useState } from 'react'
import { callAIAgent, type NormalizedAgentResponse } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Loader2, Send, Heart, Stethoscope, MapPin, Calendar, User, Home, Users, BookOpen, FileText, Settings, Star, Check, X, BookmarkPlus, Bookmark } from 'lucide-react'

// Agent IDs
const AGENT_IDS = {
  CARE_COORDINATOR: '69858f83e5d25ce3f598cb18',
  MEDICAL_TRANSLATOR: '69858f19c613a65b3c419499',
  EMOTIONAL_SUPPORT: '69858f2fe17e33c11eed1a4e',
  SERVICE_CONNECTOR: '69858f49c613a65b3c41949c',
  CARE_PLANNING: '69858f63a791e6e318b8df26',
}

// TypeScript Interfaces from actual test data
interface ManagerResponse {
  status: string
  result: {
    query_analysis: string
    agents_consulted: string[]
    coordinated_response: string
    recommended_actions: string[]
    follow_up_suggestions: string
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

interface MedicalResponse {
  status: string
  result: {
    simplified_explanation: string
    key_points: string[]
    next_steps: string
    resources: string[]
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

interface EmotionalResponse {
  status: string
  result: {
    emotional_response: string
    peer_stories: string[]
    burnout_assessment: string
    recommended_resources: string[]
    self_care_tips: string[]
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

interface ServiceProvider {
  name: string
  type: string
  location: string
  credentials: string
  specialization: string
  contact: string
  estimated_cost: string
}

interface ServiceResponse {
  status: string
  result: {
    recommended_providers: ServiceProvider[]
    total_matches: string
    search_criteria: string
    additional_notes: string
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

interface DevelopmentalGoal {
  goal: string
  timeframe: string
  milestones: string[]
}

interface CarePlanResponse {
  status: string
  result: {
    care_plan_overview: string
    therapy_schedule: {
      weekly_sessions: string[]
      priority_therapies: string[]
    }
    developmental_goals: DevelopmentalGoal[]
    daily_routine: {
      morning: string[]
      afternoon: string[]
      evening: string[]
    }
    tracking_recommendations: string
    family_support_tips: string[]
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

// Chat Message Interface
interface ChatMessage {
  role: 'user' | 'agent'
  content: string
  timestamp: Date
  agentName?: string
}

// Parent Story Interface
interface ParentStory {
  id: string
  parentName: string
  conditionType: string
  excerpt: string
  readingTime: string
  featured?: boolean
}

// Sample Data
const SAMPLE_STORIES: ParentStory[] = [
  {
    id: '1',
    parentName: 'Priya M.',
    conditionType: 'Autism Spectrum Disorder',
    excerpt: 'When Aarav was diagnosed at 3, I felt lost. Today, at 6, he\'s making incredible progress with the right support. Finding a specialized therapist changed everything for our family.',
    readingTime: '3 min read',
    featured: true,
  },
  {
    id: '2',
    parentName: 'Rajesh K.',
    conditionType: 'Down Syndrome',
    excerpt: 'Our journey with Ananya taught us that every milestone, no matter how small, deserves celebration. The support groups recommended here helped us connect with amazing families.',
    readingTime: '4 min read',
  },
  {
    id: '3',
    parentName: 'Meera S.',
    conditionType: 'Cerebral Palsy',
    excerpt: 'Finding the right occupational therapist seemed impossible until I used this platform. Now Rohan is thriving with personalized care plans that actually work.',
    readingTime: '5 min read',
  },
  {
    id: '4',
    parentName: 'Amit D.',
    conditionType: 'ADHD',
    excerpt: 'Managing ADHD while balancing work was overwhelming. The care planning tools helped us create structure that works for our whole family.',
    readingTime: '3 min read',
  },
]

// Child Profile Interface
interface ChildProfile {
  name: string
  age: number
  condition: string
  lastInteraction: string
}

const SAMPLE_CHILD_PROFILE: ChildProfile = {
  name: 'Aarav',
  age: 5,
  condition: 'Autism Spectrum Disorder',
  lastInteraction: '2 days ago',
}

export default function Home() {
  // Navigation State
  const [activeSection, setActiveSection] = useState<'dashboard' | 'stories' | 'services' | 'careplans' | 'profile'>('dashboard')

  // Chat State
  const [message, setMessage] = useState('')
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Service Directory State
  const [savedProviders, setSavedProviders] = useState<Set<string>>(new Set())
  const [serviceSearchQuery, setServiceSearchQuery] = useState('')
  const [serviceResults, setServiceResults] = useState<ServiceProvider[]>([])

  // Care Plans State
  const [carePlan, setCarePlan] = useState<CarePlanResponse | null>(null)
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set())

  // Parent Stories Filter State
  const [storyFilter, setStoryFilter] = useState<string>('all')

  // Handle Chat Message
  const handleSendMessage = async () => {
    if (!message.trim() || isLoading) return

    const userMessage: ChatMessage = {
      role: 'user',
      content: message,
      timestamp: new Date(),
    }

    setChatHistory(prev => [...prev, userMessage])
    setMessage('')
    setIsLoading(true)

    try {
      // Call Care Coordinator Manager
      const result = await callAIAgent(message, AGENT_IDS.CARE_COORDINATOR)

      if (result.success) {
        // CRITICAL: Strip markdown wrapper before parsing
        const rawResponse = result.raw_response || JSON.stringify(result.response)
        const cleanResponse = rawResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()

        let parsed: ManagerResponse
        try {
          parsed = JSON.parse(cleanResponse)
        } catch {
          // Fallback if already parsed
          parsed = result.response as any
        }

        const agentMessage: ChatMessage = {
          role: 'agent',
          content: parsed.result.coordinated_response || 'I received your message and am here to help.',
          timestamp: new Date(),
          agentName: 'Care Coordinator',
        }

        setChatHistory(prev => [...prev, agentMessage])
      } else {
        const errorMessage: ChatMessage = {
          role: 'agent',
          content: 'I apologize, but I encountered an issue processing your request. Please try again.',
          timestamp: new Date(),
          agentName: 'System',
        }
        setChatHistory(prev => [...prev, errorMessage])
      }
    } catch (error) {
      console.error('Chat error:', error)
      const errorMessage: ChatMessage = {
        role: 'agent',
        content: 'I apologize for the technical difficulty. Please try again in a moment.',
        timestamp: new Date(),
        agentName: 'System',
      }
      setChatHistory(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  // Handle Service Search
  const handleServiceSearch = async () => {
    if (!serviceSearchQuery.trim()) return

    setIsLoading(true)
    try {
      const result = await callAIAgent(serviceSearchQuery, AGENT_IDS.SERVICE_CONNECTOR)

      if (result.success) {
        const response = result.response as unknown as ServiceResponse
        if (response.result?.recommended_providers) {
          setServiceResults(response.result.recommended_providers)
        }
      }
    } catch (error) {
      console.error('Service search error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Toggle Save Provider
  const toggleSaveProvider = (providerName: string) => {
    setSavedProviders(prev => {
      const newSet = new Set(prev)
      if (newSet.has(providerName)) {
        newSet.delete(providerName)
      } else {
        newSet.add(providerName)
      }
      return newSet
    })
  }

  // Quick Access Card Click
  const handleQuickAccess = async (action: string) => {
    switch (action) {
      case 'medical':
        setMessage('I need help understanding my child\'s medical diagnosis')
        break
      case 'emotional':
        setMessage('I\'m feeling overwhelmed and need emotional support')
        break
      case 'services':
        setActiveSection('services')
        break
      case 'careplans':
        // Generate sample care plan
        setIsLoading(true)
        try {
          const result = await callAIAgent(
            `Create a care plan for ${SAMPLE_CHILD_PROFILE.name}, age ${SAMPLE_CHILD_PROFILE.age}, with ${SAMPLE_CHILD_PROFILE.condition}`,
            AGENT_IDS.CARE_PLANNING
          )
          if (result.success) {
            setCarePlan(result.response as unknown as CarePlanResponse)
            setActiveSection('careplans')
          }
        } catch (error) {
          console.error('Care plan error:', error)
        } finally {
          setIsLoading(false)
        }
        break
    }
  }

  // Toggle Task Completion
  const toggleTaskCompletion = (task: string) => {
    setCompletedTasks(prev => {
      const newSet = new Set(prev)
      if (newSet.has(task)) {
        newSet.delete(task)
      } else {
        newSet.add(task)
      }
      return newSet
    })
  }

  // Filter Stories
  const filteredStories = storyFilter === 'all'
    ? SAMPLE_STORIES
    : SAMPLE_STORIES.filter(story => story.conditionType === storyFilter)

  return (
    <div className="min-h-screen bg-[#FFF8F0] flex">
      {/* Left Sidebar Navigation */}
      <aside className="w-64 bg-white border-r border-gray-200 p-6 flex flex-col">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#4ECDC4]">SaathiCare</h1>
          <p className="text-sm text-gray-600 mt-1">Support for every step</p>
        </div>

        <nav className="flex-1 space-y-2">
          <button
            onClick={() => setActiveSection('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeSection === 'dashboard'
                ? 'bg-[#4ECDC4] text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Home size={20} />
            <span className="font-medium">Dashboard</span>
          </button>

          <button
            onClick={() => setActiveSection('stories')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeSection === 'stories'
                ? 'bg-[#4ECDC4] text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Users size={20} />
            <span className="font-medium">Parent Stories</span>
          </button>

          <button
            onClick={() => setActiveSection('services')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeSection === 'services'
                ? 'bg-[#4ECDC4] text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <MapPin size={20} />
            <span className="font-medium">Service Directory</span>
          </button>

          <button
            onClick={() => setActiveSection('careplans')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeSection === 'careplans'
                ? 'bg-[#4ECDC4] text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Calendar size={20} />
            <span className="font-medium">Care Plans</span>
          </button>

          <button
            onClick={() => setActiveSection('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeSection === 'profile'
                ? 'bg-[#4ECDC4] text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Settings size={20} />
            <span className="font-medium">Profile Settings</span>
          </button>
        </nav>

        {/* Child Profile Summary */}
        <Card className="mt-6 border-[#4ECDC4]">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">Child Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="font-semibold text-gray-900">{SAMPLE_CHILD_PROFILE.name}</p>
            <p className="text-sm text-gray-600">Age: {SAMPLE_CHILD_PROFILE.age}</p>
            <p className="text-xs text-gray-500">{SAMPLE_CHILD_PROFILE.condition}</p>
            <p className="text-xs text-[#4ECDC4]">Last interaction: {SAMPLE_CHILD_PROFILE.lastInteraction}</p>
          </CardContent>
        </Card>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {activeSection === 'dashboard' && 'Welcome Back!'}
              {activeSection === 'stories' && 'Parent Stories'}
              {activeSection === 'services' && 'Service Directory'}
              {activeSection === 'careplans' && 'Care Plans'}
              {activeSection === 'profile' && 'Profile Settings'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {activeSection === 'dashboard' && 'How can we support you today?'}
              {activeSection === 'stories' && 'Learn from experiences of other parents'}
              {activeSection === 'services' && 'Find verified providers near you'}
              {activeSection === 'careplans' && 'Manage your personalized care plans'}
              {activeSection === 'profile' && 'Manage your account and preferences'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#FF6B6B] rounded-full flex items-center justify-center">
              <User size={20} className="text-white" />
            </div>
          </div>
        </header>

        {/* Dashboard Section */}
        {activeSection === 'dashboard' && (
          <div className="flex-1 flex flex-col p-8">
            {/* Quick Access Cards - Top 40% */}
            <div className="grid grid-cols-2 gap-6 mb-8">
              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-l-[#4ECDC4]"
                onClick={() => handleQuickAccess('medical')}
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-[#4ECDC4] bg-opacity-10 rounded-full flex items-center justify-center">
                      <Stethoscope size={24} className="text-[#4ECDC4]" />
                    </div>
                    <CardTitle className="text-lg">Medical Help</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    Get medical terms explained in simple language you can understand
                  </p>
                </CardContent>
              </Card>

              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-l-[#FF6B6B]"
                onClick={() => handleQuickAccess('emotional')}
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-[#FF6B6B] bg-opacity-10 rounded-full flex items-center justify-center">
                      <Heart size={24} className="text-[#FF6B6B]" />
                    </div>
                    <CardTitle className="text-lg">Emotional Support</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    Connect with peer stories and get emotional guidance when you need it
                  </p>
                </CardContent>
              </Card>

              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-l-[#4ECDC4]"
                onClick={() => handleQuickAccess('services')}
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-[#4ECDC4] bg-opacity-10 rounded-full flex items-center justify-center">
                      <MapPin size={24} className="text-[#4ECDC4]" />
                    </div>
                    <CardTitle className="text-lg">Find Services</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    Discover verified therapists and specialists in your area
                  </p>
                </CardContent>
              </Card>

              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-l-[#FF6B6B]"
                onClick={() => handleQuickAccess('careplans')}
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-[#FF6B6B] bg-opacity-10 rounded-full flex items-center justify-center">
                      <Calendar size={24} className="text-[#FF6B6B]" />
                    </div>
                    <CardTitle className="text-lg">My Care Plans</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    Track goals, milestones, and daily routines for your child
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Chat Interface - Bottom 60% */}
            <Card className="flex-1 flex flex-col shadow-lg">
              <CardHeader className="border-b border-gray-200">
                <CardTitle className="flex items-center gap-2">
                  <Heart size={20} className="text-[#FF6B6B]" />
                  Get Support
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col p-0">
                {/* Chat History */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {chatHistory.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                      <Heart size={48} className="mx-auto text-[#4ECDC4] mb-4 opacity-20" />
                      <p className="text-lg font-medium">We're here to support you</p>
                      <p className="text-sm mt-2">
                        Share your concerns, questions, or just what's on your mind today
                      </p>
                    </div>
                  ) : (
                    chatHistory.map((msg, idx) => (
                      <div
                        key={idx}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                            msg.role === 'user'
                              ? 'bg-[#4ECDC4] text-white'
                              : 'bg-white border border-gray-200 text-gray-900'
                          }`}
                        >
                          {msg.role === 'agent' && msg.agentName && (
                            <p className="text-xs text-gray-500 mb-1 font-medium">
                              {msg.agentName}
                            </p>
                          )}
                          <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                          <p
                            className={`text-xs mt-1 ${
                              msg.role === 'user' ? 'text-white opacity-70' : 'text-gray-400'
                            }`}
                          >
                            {msg.timestamp.toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3">
                        <Loader2 size={20} className="animate-spin text-[#4ECDC4]" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Message Input */}
                <div className="border-t border-gray-200 p-4">
                  <div className="flex gap-2">
                    <Input
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Type your message here..."
                      className="flex-1"
                      disabled={isLoading}
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={isLoading || !message.trim()}
                      className="bg-[#4ECDC4] hover:bg-[#3db8b0] text-white"
                    >
                      {isLoading ? (
                        <Loader2 size={20} className="animate-spin" />
                      ) : (
                        <Send size={20} />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Parent Stories Section */}
        {activeSection === 'stories' && (
          <div className="flex-1 overflow-y-auto p-8">
            {/* Filter Bar */}
            <div className="mb-6 flex gap-3">
              <Button
                onClick={() => setStoryFilter('all')}
                variant={storyFilter === 'all' ? 'default' : 'outline'}
                className={storyFilter === 'all' ? 'bg-[#4ECDC4] hover:bg-[#3db8b0]' : ''}
              >
                All Stories
              </Button>
              <Button
                onClick={() => setStoryFilter('Autism Spectrum Disorder')}
                variant={storyFilter === 'Autism Spectrum Disorder' ? 'default' : 'outline'}
                className={storyFilter === 'Autism Spectrum Disorder' ? 'bg-[#4ECDC4] hover:bg-[#3db8b0]' : ''}
              >
                Autism
              </Button>
              <Button
                onClick={() => setStoryFilter('Down Syndrome')}
                variant={storyFilter === 'Down Syndrome' ? 'default' : 'outline'}
                className={storyFilter === 'Down Syndrome' ? 'bg-[#4ECDC4] hover:bg-[#3db8b0]' : ''}
              >
                Down Syndrome
              </Button>
              <Button
                onClick={() => setStoryFilter('Cerebral Palsy')}
                variant={storyFilter === 'Cerebral Palsy' ? 'default' : 'outline'}
                className={storyFilter === 'Cerebral Palsy' ? 'bg-[#4ECDC4] hover:bg-[#3db8b0]' : ''}
              >
                Cerebral Palsy
              </Button>
            </div>

            {/* Featured Story */}
            {filteredStories.find(s => s.featured) && (
              <Card className="mb-6 border-[#FF6B6B] border-l-4 shadow-lg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-[#FF6B6B] bg-[#FF6B6B] bg-opacity-10 px-3 py-1 rounded-full">
                        Featured Story
                      </span>
                      <CardTitle className="mt-3">{filteredStories.find(s => s.featured)?.parentName}</CardTitle>
                      <p className="text-sm text-gray-600 mt-1">
                        {filteredStories.find(s => s.featured)?.conditionType}
                      </p>
                    </div>
                    <BookOpen size={24} className="text-[#FF6B6B]" />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 mb-3">
                    {filteredStories.find(s => s.featured)?.excerpt}
                  </p>
                  <p className="text-xs text-gray-500">
                    {filteredStories.find(s => s.featured)?.readingTime}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Story Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredStories.filter(s => !s.featured).map((story) => (
                <Card
                  key={story.id}
                  className="hover:shadow-lg transition-shadow cursor-pointer"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{story.parentName}</CardTitle>
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full inline-block mt-2">
                          {story.conditionType}
                        </span>
                      </div>
                      <Users size={20} className="text-[#4ECDC4]" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-700 mb-3">{story.excerpt}</p>
                    <p className="text-xs text-gray-500">{story.readingTime}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Service Directory Section */}
        {activeSection === 'services' && (
          <div className="flex-1 overflow-y-auto p-8">
            {/* Search Bar */}
            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="flex gap-2">
                  <Input
                    value={serviceSearchQuery}
                    onChange={(e) => setServiceSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleServiceSearch()}
                    placeholder="Search for therapists, specialists, location..."
                    className="flex-1"
                  />
                  <Button
                    onClick={handleServiceSearch}
                    disabled={isLoading}
                    className="bg-[#4ECDC4] hover:bg-[#3db8b0] text-white"
                  >
                    {isLoading ? <Loader2 size={20} className="animate-spin" /> : 'Search'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Saved Providers Section */}
            {savedProviders.size > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Bookmark size={20} className="text-[#FF6B6B]" />
                  Saved Providers ({savedProviders.size})
                </h3>
              </div>
            )}

            {/* Provider Cards */}
            {serviceResults.length > 0 ? (
              <div className="space-y-4">
                {serviceResults.map((provider, idx) => (
                  <Card key={idx} className="border-l-4 border-l-[#4ECDC4]">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg flex items-center gap-2">
                            {provider.name}
                            <span className="text-xs font-normal text-white bg-[#4ECDC4] px-2 py-1 rounded-full">
                              Verified
                            </span>
                          </CardTitle>
                          <p className="text-sm text-gray-600 mt-1">{provider.type}</p>
                        </div>
                        <button
                          onClick={() => toggleSaveProvider(provider.name)}
                          className="text-gray-400 hover:text-[#FF6B6B] transition-colors"
                        >
                          {savedProviders.has(provider.name) ? (
                            <Bookmark size={20} className="fill-current text-[#FF6B6B]" />
                          ) : (
                            <BookmarkPlus size={20} />
                          )}
                        </button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-500 font-medium mb-1">Location</p>
                          <p className="text-sm text-gray-900 flex items-center gap-1">
                            <MapPin size={14} className="text-[#4ECDC4]" />
                            {provider.location}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-medium mb-1">Credentials</p>
                          <p className="text-sm text-gray-900">{provider.credentials}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-medium mb-1">Specialization</p>
                          <p className="text-sm text-gray-900">{provider.specialization}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-medium mb-1">Estimated Cost</p>
                          <p className="text-sm text-gray-900 font-semibold text-[#FF6B6B]">
                            {provider.estimated_cost}
                          </p>
                        </div>
                      </div>
                      <div className="pt-3 border-t border-gray-200">
                        <p className="text-xs text-gray-500 font-medium mb-1">Contact</p>
                        <p className="text-sm text-gray-900">{provider.contact}</p>
                      </div>
                      <Button className="w-full bg-[#4ECDC4] hover:bg-[#3db8b0] text-white mt-3">
                        Contact Provider
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <MapPin size={48} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">
                  Search for providers to see results here
                </p>
              </div>
            )}
          </div>
        )}

        {/* Care Plans Section */}
        {activeSection === 'careplans' && (
          <div className="flex-1 overflow-y-auto p-8">
            {carePlan ? (
              <div className="space-y-6">
                {/* Care Plan Overview */}
                <Card className="border-l-4 border-l-[#4ECDC4]">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar size={20} className="text-[#4ECDC4]" />
                      Care Plan Overview
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">{carePlan.result.care_plan_overview}</p>
                  </CardContent>
                </Card>

                {/* Therapy Schedule */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Therapy Schedule</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm font-semibold text-gray-700 mb-2">Weekly Sessions</p>
                      <div className="space-y-2">
                        {carePlan.result.therapy_schedule.weekly_sessions.map((session, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                            <Check size={16} className="text-[#4ECDC4]" />
                            {session}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-700 mb-2">Priority Therapies</p>
                      <div className="flex gap-2 flex-wrap">
                        {carePlan.result.therapy_schedule.priority_therapies.map((therapy, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-[#FF6B6B] bg-opacity-10 text-[#FF6B6B] px-3 py-1 rounded-full"
                          >
                            {therapy}
                          </span>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Developmental Goals */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Developmental Goals</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {carePlan.result.developmental_goals.map((goal, idx) => (
                      <div key={idx} className="border-l-4 border-[#4ECDC4] pl-4">
                        <p className="font-semibold text-gray-900">{goal.goal}</p>
                        <p className="text-xs text-gray-500 mt-1">Timeframe: {goal.timeframe}</p>
                        <div className="mt-3 space-y-1">
                          {goal.milestones.map((milestone, mIdx) => (
                            <div key={mIdx} className="flex items-start gap-2">
                              <div className="w-4 h-4 rounded-full border-2 border-[#4ECDC4] mt-0.5" />
                              <p className="text-sm text-gray-700">{milestone}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Daily Routine */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Daily Routine</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {['morning', 'afternoon', 'evening'].map((period) => (
                      <div key={period}>
                        <p className="text-sm font-semibold text-gray-700 mb-2 capitalize">
                          {period}
                        </p>
                        <div className="space-y-2">
                          {carePlan.result.daily_routine[period as keyof typeof carePlan.result.daily_routine].map(
                            (task, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-3 p-2 rounded hover:bg-gray-50 cursor-pointer"
                                onClick={() => toggleTaskCompletion(`${period}-${idx}`)}
                              >
                                <div
                                  className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                                    completedTasks.has(`${period}-${idx}`)
                                      ? 'bg-[#4ECDC4] border-[#4ECDC4]'
                                      : 'border-gray-300'
                                  }`}
                                >
                                  {completedTasks.has(`${period}-${idx}`) && (
                                    <Check size={14} className="text-white" />
                                  )}
                                </div>
                                <p
                                  className={`text-sm ${
                                    completedTasks.has(`${period}-${idx}`)
                                      ? 'line-through text-gray-400'
                                      : 'text-gray-700'
                                  }`}
                                >
                                  {task}
                                </p>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Family Support Tips */}
                <Card className="border-l-4 border-l-[#FF6B6B]">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Heart size={20} className="text-[#FF6B6B]" />
                      Family Support Tips
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {carePlan.result.family_support_tips.map((tip, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <Star size={16} className="text-[#FF6B6B] mt-0.5" />
                          <p className="text-sm text-gray-700">{tip}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="text-center py-12">
                <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500 mb-4">No care plan loaded yet</p>
                <Button
                  onClick={() => handleQuickAccess('careplans')}
                  disabled={isLoading}
                  className="bg-[#4ECDC4] hover:bg-[#3db8b0] text-white"
                >
                  {isLoading ? (
                    <Loader2 size={20} className="animate-spin" />
                  ) : (
                    'Generate Care Plan'
                  )}
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Profile Settings Section */}
        {activeSection === 'profile' && (
          <div className="flex-1 overflow-y-auto p-8">
            <div className="max-w-2xl mx-auto space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Parent Name</label>
                    <Input defaultValue="Priya Sharma" className="mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Email</label>
                    <Input defaultValue="priya.sharma@example.com" className="mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Phone</label>
                    <Input defaultValue="+91 98765 43210" className="mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Location</label>
                    <Input defaultValue="Mumbai, Maharashtra" className="mt-1" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Child Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Child Name</label>
                    <Input defaultValue={SAMPLE_CHILD_PROFILE.name} className="mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Age</label>
                    <Input defaultValue={SAMPLE_CHILD_PROFILE.age.toString()} className="mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Condition</label>
                    <Input defaultValue={SAMPLE_CHILD_PROFILE.condition} className="mt-1" />
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-3">
                <Button className="flex-1 bg-[#4ECDC4] hover:bg-[#3db8b0] text-white">
                  Save Changes
                </Button>
                <Button variant="outline" className="flex-1">
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
