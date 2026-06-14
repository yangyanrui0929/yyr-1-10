import { useState } from 'react'
import { Wind, Plus, Minus, Sparkles, AlertTriangle, RefreshCw, Droplets } from 'lucide-react'
import { useGameStore } from '@/store/useGameStore'
import type { AromaType } from '@/types'
import {
  getAromaEmoji,
  getAromaDescription,
  getConcentrationLevel,
  getTotalAromaBonus,
} from '@/utils/aroma'

const AROMA_COLORS: Record<AromaType, string> = {
  清雅: 'bg-tea',
  甜暖: 'bg-rose-400',
  辛烈: 'bg-orange-500',
  幽冷: 'bg-indigo-400',
}

const AROMA_TYPES: AromaType[] = ['清雅', '甜暖', '辛烈', '幽冷']

export default function AromaBlender() {
  const {
    snacks,
    aroma,
    weather,
    currentStory,
    blendSnackForAroma,
    clearAromaBlend,
    applyAroma,
    performanceActive,
  } = useGameStore()

  const [localQtys, setLocalQtys] = useState<Record<string, number>>(aroma.blendedSnacks)

  const handleQtyChange = (snackId: string, delta: number) => {
    const current = localQtys[snackId] || 0
    const snack = snacks.find((s) => s.id === snackId)
    if (!snack) return

    const maxQty = Math.min(snack.stock, 20)
    const newQty = Math.max(0, Math.min(maxQty, current + delta))
    const newQtys = { ...localQtys }
    if (newQty > 0) {
      newQtys[snackId] = newQty
    } else {
      delete newQtys[snackId]
    }
    setLocalQtys(newQtys)
    blendSnackForAroma(snackId, newQty)
  }

  const handleClear = () => {
    setLocalQtys({})
    clearAromaBlend()
  }

  const handleApply = () => {
    applyAroma()
    setLocalQtys({})
  }

  const concLevel = getConcentrationLevel(aroma.totalConcentration)
  const totalAromaBonus = getTotalAromaBonus(aroma.moodBonus)
  const maxAromaValue = Math.max(...AROMA_TYPES.map((t) => aroma.currentAroma[t]), 1)
  const hasBlended = Object.keys(aroma.blendedSnacks).length > 0
  const isRaining = weather === '雨'

  return (
    <div className="scroll-panel">
      <h2 className="text-2xl font-brush text-sandal mb-2 flex items-center gap-2">
        <Wind className="w-6 h-6" /> 茶香氛围调配
      </h2>
      <p className="text-sm text-ink-light mb-4">
        选择库存茶点进行调配，营造今夜的香气氛围。香气可增强故事情绪感染力，但过浓会伤及耐心。
        {isRaining && (
          <span className="text-gold ml-2">🌧️ 雨夜香气扩散提升 50%</span>
        )}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="divider-ancient font-brush text-lg mb-3">【选择茶点】</div>
          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {snacks.map((s) => {
              const q = localQtys[s.id] || 0
              const totalCost = s.cost * q
              const hasStock = s.stock > 0
              const maxQty = Math.min(s.stock, 20)
              return (
                <div
                  key={s.id}
                  className={`card-ancient ${!hasStock ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{s.emoji}</span>
                        <div>
                          <div className="font-song font-semibold text-ink">{s.name}</div>
                          <div className="text-xs text-ink-light">
                            库存 {s.stock} · 进价 {s.cost}文
                          </div>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {Object.entries(s.aroma).map(([type, value]) => (
                          <span
                            key={type}
                            className={`text-xs px-2 py-0.5 rounded-full text-white ${AROMA_COLORS[type as AromaType]}`}
                          >
                            {getAromaEmoji(type as AromaType)} {type} +{value}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-sandal/20">
                    <div className="flex items-center gap-1 bg-paper-dark rounded-full px-1">
                      <button
                        onClick={() => handleQtyChange(s.id, -1)}
                        disabled={!hasStock || performanceActive}
                        className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-sandal/20 text-sandal disabled:opacity-30"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-song font-semibold">{q}</span>
                      <button
                        onClick={() => handleQtyChange(s.id, 1)}
                        disabled={!hasStock || q >= maxQty || performanceActive}
                        className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-sandal/20 text-sandal disabled:opacity-30"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="text-right">
                      {q > 0 && (
                        <div className="text-xs text-ink-light">消耗 {totalCost} 文</div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="flex gap-3 mt-4">
            <button
              onClick={handleClear}
              disabled={!hasBlended || performanceActive}
              className="btn-wood text-sm flex-1 flex items-center justify-center gap-2 disabled:opacity-30"
            >
              <RefreshCw className="w-4 h-4" /> 清空
            </button>
            <button
              onClick={handleApply}
              disabled={!hasBlended || performanceActive}
              className="btn-gold text-sm flex-1 flex items-center justify-center gap-2 disabled:opacity-30"
            >
              <Sparkles className="w-4 h-4" /> 应用香气
            </button>
          </div>
        </div>

        <div>
          <div className="divider-ancient font-brush text-lg mb-3">【香气预览】</div>

          <div className="card-ancient mb-4">
            <div className="flex items-center justify-between mb-3">
              <span className="font-song text-ink-light">香气浓度</span>
              <span className={`font-brush text-xl ${concLevel.color}`}>
                {concLevel.level}
              </span>
            </div>
            <div className="h-3 bg-paper-dark rounded-full overflow-hidden mb-2">
              <div
                className={`h-full transition-all ${
                  aroma.totalConcentration >= 40
                    ? 'bg-cinnabar'
                    : aroma.totalConcentration >= 30
                    ? 'bg-gold'
                    : 'bg-tea'
                }`}
                style={{ width: `${Math.min(100, (aroma.totalConcentration / 50) * 100)}%` }}
              />
            </div>
            <div className="text-xs text-ink-light">{concLevel.description}</div>
            {aroma.totalConcentration > 0 && (
              <div className="text-xs text-ink-light mt-1">
                数值：{aroma.totalConcentration.toFixed(1)}
              </div>
            )}
          </div>

          <div className="card-ancient mb-4">
            <div className="font-song text-ink-light mb-3">香气组成</div>
            <div className="space-y-3">
              {AROMA_TYPES.map((type) => {
                const value = aroma.currentAroma[type]
                const pct = (value / maxAromaValue) * 100
                return (
                  <div key={type}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="flex items-center gap-1">
                        {getAromaEmoji(type)} {type}
                      </span>
                      <span className="font-song">{value.toFixed(1)}</span>
                    </div>
                    <div className="h-2 bg-paper-dark rounded-full overflow-hidden">
                      <div
                        className={`h-full ${AROMA_COLORS[type]}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {aroma.dominantAroma && (
            <div className="card-ancient mb-4 text-center">
              <div className="text-4xl mb-2">
                {getAromaEmoji(aroma.dominantAroma)}
              </div>
              <div className="font-brush text-xl text-sandal mb-1">
                {aroma.dominantAroma}
              </div>
              <div className="text-sm text-ink-light">
                {getAromaDescription(aroma.dominantAroma)}
              </div>
            </div>
          )}

          {currentStory && Object.keys(aroma.moodBonus).length > 0 && (
            <div className="card-ancient mb-4">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-gold" />
                <span className="font-song text-ink-light">情绪增益</span>
                <span className="ml-auto font-brush text-gold">
                  +{totalAromaBonus.toFixed(0)}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(aroma.moodBonus).map(([tag, bonus]) => (
                  <span
                    key={tag}
                    className="text-xs px-2 py-1 rounded-full bg-gold/20 text-gold"
                  >
                    {tag} +{bonus.toFixed(0)}
                  </span>
                ))}
              </div>
              <div className="text-xs text-ink-light mt-3">
                将为「{currentStory.title}」提供额外收入加成
              </div>
            </div>
          )}

          {isRaining && (
            <div className="card-ancient mb-4 p-3 bg-gold/5 border-2 border-gold/30">
              <div className="flex items-center gap-2 text-gold">
                <Droplets className="w-4 h-4" />
                <span className="text-sm">雨夜扩散效果激活</span>
              </div>
              <div className="text-xs text-ink-light mt-1">
                所有香气贡献提升 50%，但过浓风险也相应增加
              </div>
            </div>
          )}

          {aroma.patiencePenalty > 0 && (
            <div className="card-ancient p-3 bg-cinnabar/5 border-2 border-cinnabar/30">
              <div className="flex items-center gap-2 text-cinnabar">
                <AlertTriangle className="w-4 h-4" />
                <span className="text-sm">香气过浓警告</span>
              </div>
              <div className="text-xs text-ink-light mt-1">
                当前浓度超过阈值，将损失 -{aroma.patiencePenalty.toFixed(1)} 耐心值，
                客人满意度可能下降
              </div>
            </div>
          )}

          {!hasBlended && (
            <div className="text-center py-8 text-ink-light">
              <Wind className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p>尚未选择任何茶点</p>
              <p className="text-sm">从左侧选择茶点开始调配</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
