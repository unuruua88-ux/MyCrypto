'use client'

import { useState, useRef } from 'react'
import { signIn, useSession } from 'next-auth/react'
import { Upload, Brain, Target, AlertTriangle, TrendingUp, Loader2, X, Image as ImageIcon } from 'lucide-react'

interface AnalysisResult {
  symbol?: string | null
  timeframe?: string | null
  trend: string
  entryPoint?: number | null
  stopLoss?: number | null
  takeProfit1?: number | null
  takeProfit2?: number | null
  takeProfit3?: number | null
  riskReward?: number | null
  confidence: number
  analysis: string
}

// AI зургаас уншиж чадаагүй үнийг зураасаар үзүүлнэ
const formatPrice = (value?: number | null) =>
  value == null ? '—' : value.toLocaleString(undefined, { maximumFractionDigits: 8 })

// Том зургийг жижигрүүлж илгээнэ (Vercel нэг хүсэлтэд 4.5 MB хүртэл авна)
async function readImage(file: File) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')!
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.9)
}

export default function AIAnalysisPage() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [language, setLanguage] = useState<'mn' | 'en'>('mn')
  const { data: session } = useSession()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const selectFile = async (file?: File) => {
    if (!file) return
    setResult(null)
    setError(null)
    try {
      setSelectedImage(await readImage(file))
    } catch {
      setError('This file could not be opened as an image')
    }
  }

  const analyzeChart = async () => {
    if (!selectedImage) return
    if (!session) {
      signIn('google', { callbackUrl: '/ai-analysis' })
      return
    }

    setIsAnalyzing(true)
    setError(null)
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: selectedImage, language }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setResult(data)
    } catch (error) {
      setError((error instanceof Error && error.message) || 'Analysis failed. Please try again.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const clearImage = () => {
    setSelectedImage(null)
    setResult(null)
    setError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold gradient-text">AI Chart Analysis</h1>
          <p className="text-dark-400 mt-1">Upload a trading chart and let AI analyze it for you</p>
        </div>
        <div className="flex gap-1 bg-dark-700 rounded-lg p-1">
          {(['mn', 'en'] as const).map((code) => (
            <button
              key={code}
              onClick={() => setLanguage(code)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                language === code ? 'bg-accent-purple text-white' : 'text-dark-400 hover:text-white'
              }`}
            >
              {code === 'mn' ? 'Монгол' : 'English'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Section */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-accent-blue" />
            Chart Image
          </h2>

          {!selectedImage ? (
            <div
              onDrop={(e) => {
                e.preventDefault()
                selectFile(e.dataTransfer.files[0])
              }}
              onDragOver={(e) => e.preventDefault()}
              className="border-2 border-dashed border-dark-600 rounded-xl p-8 text-center hover:border-accent-blue transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-12 h-12 mx-auto text-dark-400 mb-4" />
              <p className="text-dark-400 mb-2">Drag and drop your chart image here</p>
              <p className="text-dark-500 text-sm mb-4">or click to browse</p>
              <button className="btn-primary">
                Select Image
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => selectFile(e.target.files?.[0])}
                className="hidden"
              />
            </div>
          ) : (
            <div className="relative">
              <img
                src={selectedImage}
                alt="Chart"
                className="w-full rounded-xl"
              />
              <button
                onClick={clearImage}
                className="absolute top-2 right-2 p-2 bg-dark-900/80 rounded-full hover:bg-dark-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}

          {selectedImage && !isAnalyzing && !result && (
            <button
              onClick={analyzeChart}
              className="btn-success w-full mt-4 flex items-center justify-center gap-2"
            >
              <Brain className="w-5 h-5" />
              {session ? 'Analyze with AI' : 'Sign in to analyze'}
            </button>
          )}

          {error && (
            <p className="mt-4 p-4 bg-accent-red/10 text-accent-red rounded-lg text-sm">{error}</p>
          )}

          {isAnalyzing && (
            <div className="flex items-center justify-center gap-3 mt-4 p-4 bg-dark-700 rounded-lg">
              <Loader2 className="w-5 h-5 animate-spin text-accent-blue" />
              <span className="text-dark-400">AI is analyzing your chart...</span>
            </div>
          )}
        </div>

        {/* Results Section */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Brain className="w-5 h-5 text-accent-purple" />
            Analysis Result
          </h2>

          {!result ? (
            <div className="flex flex-col items-center justify-center h-64 text-dark-400">
              <Brain className="w-16 h-16 mb-4 opacity-20" />
              <p>Upload a chart to see AI analysis</p>
            </div>
          ) : (
            <div className="space-y-4">
              {(result.symbol || result.timeframe) && (
                <p className="font-semibold">{[result.symbol, result.timeframe].filter(Boolean).join(' · ')}</p>
              )}

              {/* Trend Badge */}
              <div className="flex items-center justify-between">
                <span className="text-dark-400">Trend</span>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  result.trend === 'BULLISH'
                    ? 'bg-accent-green/20 text-accent-green'
                    : result.trend === 'BEARISH'
                    ? 'bg-accent-red/20 text-accent-red'
                    : 'bg-dark-600 text-dark-400'
                }`}>
                  {result.trend}
                </span>
              </div>

              {/* Confidence */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-dark-400">Confidence</span>
                  <span className="font-semibold">{result.confidence}%</span>
                </div>
                <div className="w-full bg-dark-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-accent-blue to-accent-green h-2 rounded-full transition-all duration-500"
                    style={{ width: `${result.confidence}%` }}
                  />
                </div>
              </div>

              {/* Price Levels */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-dark-700 rounded-lg">
                <div>
                  <div className="flex items-center gap-2 text-dark-400 text-sm mb-1">
                    <Target className="w-4 h-4" />
                    Entry Point
                  </div>
                  <p className="text-xl font-bold">{formatPrice(result.entryPoint)}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-accent-red text-sm mb-1">
                    <AlertTriangle className="w-4 h-4" />
                    Stop Loss
                  </div>
                  <p className="text-xl font-bold text-accent-red">{formatPrice(result.stopLoss)}</p>
                </div>
              </div>

              {/* Take Profits */}
              <div className="space-y-2">
                <p className="text-dark-400 text-sm flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-accent-green" />
                  Take Profit Levels
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-3 bg-accent-green/10 rounded-lg text-center">
                    <p className="text-xs text-dark-400">TP1</p>
                    <p className="font-semibold text-accent-green">{formatPrice(result.takeProfit1)}</p>
                  </div>
                  <div className="p-3 bg-accent-green/10 rounded-lg text-center">
                    <p className="text-xs text-dark-400">TP2</p>
                    <p className="font-semibold text-accent-green">{formatPrice(result.takeProfit2)}</p>
                  </div>
                  <div className="p-3 bg-accent-green/10 rounded-lg text-center">
                    <p className="text-xs text-dark-400">TP3</p>
                    <p className="font-semibold text-accent-green">{formatPrice(result.takeProfit3)}</p>
                  </div>
                </div>
              </div>

              {/* Risk/Reward */}
              <div className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
                <span className="text-dark-400">Risk/Reward Ratio</span>
                <span className="font-bold text-accent-blue">{result.riskReward == null ? '—' : `1:${result.riskReward}`}</span>
              </div>

              {/* Analysis Text */}
              <div className="p-4 bg-dark-700 rounded-lg">
                <p className="text-dark-400 text-sm mb-2">AI Analysis</p>
                <p className="text-sm leading-relaxed whitespace-pre-line">{result.analysis}</p>
              </div>
              <p className="text-dark-400 text-xs">AI can be wrong. This is not financial advice.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
