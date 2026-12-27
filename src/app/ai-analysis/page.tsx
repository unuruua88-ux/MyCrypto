'use client'

import { useState, useRef } from 'react'
import { Upload, Brain, Target, AlertTriangle, TrendingUp, Loader2, X, Image as ImageIcon } from 'lucide-react'

interface AnalysisResult {
  trend: string
  entryPoint: number
  stopLoss: number
  takeProfit1: number
  takeProfit2: number
  takeProfit3: number
  riskReward: number
  confidence: number
  analysis: string
}

export default function AIAnalysisPage() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setSelectedImage(reader.result as string)
        setResult(null)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setSelectedImage(reader.result as string)
        setResult(null)
      }
      reader.readAsDataURL(file)
    }
  }

  const analyzeChart = async () => {
    if (!selectedImage) return

    setIsAnalyzing(true)

    // Simulate API call - will be replaced with real Gemini AI call
    await new Promise(resolve => setTimeout(resolve, 3000))

    // Mock result
    setResult({
      trend: 'BULLISH',
      entryPoint: 44500,
      stopLoss: 43200,
      takeProfit1: 45800,
      takeProfit2: 47200,
      takeProfit3: 49000,
      riskReward: 2.5,
      confidence: 78,
      analysis: `Based on the chart analysis, I can see a clear bullish pattern forming. The price has been consolidating near the support level and showing signs of a potential breakout.

Key observations:
1. Higher lows forming - indicating buyer strength
2. Volume increasing on green candles
3. RSI showing bullish divergence
4. MACD about to cross bullish

Recommendation: Consider entering a long position with proper risk management. Set stop loss below the recent swing low and scale out at multiple take profit levels.`,
    })

    setIsAnalyzing(false)
  }

  const clearImage = () => {
    setSelectedImage(null)
    setResult(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold gradient-text">AI Chart Analysis</h1>
        <p className="text-dark-400 mt-1">Upload a trading chart and let AI analyze it for you</p>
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
              onDrop={handleDrop}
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
                onChange={handleImageUpload}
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
              Analyze with AI
            </button>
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
                  <p className="text-xl font-bold">${result.entryPoint.toLocaleString()}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-accent-red text-sm mb-1">
                    <AlertTriangle className="w-4 h-4" />
                    Stop Loss
                  </div>
                  <p className="text-xl font-bold text-accent-red">${result.stopLoss.toLocaleString()}</p>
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
                    <p className="font-semibold text-accent-green">${result.takeProfit1.toLocaleString()}</p>
                  </div>
                  <div className="p-3 bg-accent-green/10 rounded-lg text-center">
                    <p className="text-xs text-dark-400">TP2</p>
                    <p className="font-semibold text-accent-green">${result.takeProfit2.toLocaleString()}</p>
                  </div>
                  <div className="p-3 bg-accent-green/10 rounded-lg text-center">
                    <p className="text-xs text-dark-400">TP3</p>
                    <p className="font-semibold text-accent-green">${result.takeProfit3.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Risk/Reward */}
              <div className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
                <span className="text-dark-400">Risk/Reward Ratio</span>
                <span className="font-bold text-accent-blue">1:{result.riskReward}</span>
              </div>

              {/* Analysis Text */}
              <div className="p-4 bg-dark-700 rounded-lg">
                <p className="text-dark-400 text-sm mb-2">AI Analysis</p>
                <p className="text-sm leading-relaxed whitespace-pre-line">{result.analysis}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
