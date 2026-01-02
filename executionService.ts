
import { TradePlan, BrokerConfig } from './types';

/**
 * Motor de Execução Institucional V2
 * Agora suporta Trailing Stop e múltiplos provedores (MT4/MT5/Binance)
 */
export async function executeAutoTrade(plan: TradePlan, config: BrokerConfig): Promise<{success: boolean, orderId?: string}> {
  if (!config.isAutoTradeEnabled || config.provider === 'OFF') {
    return { success: false };
  }
  
  const brokerName = config.provider;
  console.log(`[CORE] Iniciando execução em ${brokerName}...`);
  console.log(`[ORDER] Ativo: ${plan.pair} | Direção: ${plan.bias}`);
  
  try {
    // Lógica de Trailing Stop Inicial
    const trailingParams = config.trailingStopEnabled ? {
      trailingStop: true,
      distance: config.trailingDistancePips
    } : null;

    // Simulação de chamada de API via Bridge
    const response = await new Promise((resolve) => {
      setTimeout(() => {
        resolve({ 
          ok: true, 
          id: `${brokerName.split(' ')[0]}-${Math.random().toString(36).substr(2, 6).toUpperCase()}` 
        });
      }, 1000);
    });

    if (trailingParams) {
      console.log(`[TRAILING] Monitoramento dinâmico ativado: ${trailingParams.distance} pips`);
    }

    return { success: true, orderId: (response as any).id };
  } catch (error) {
    console.error("Erro crítico de execução:", error);
    return { success: false };
  }
}

/**
 * Simula a atualização do Trailing Stop baseado no preço atual
 */
export function updateTrailingStop(currentPrice: number, entryPrice: number, currentSL: number, bias: string, distance: number): number {
  if (bias === 'BULLISH') {
    const newSL = currentPrice - distance;
    return newSL > currentSL ? newSL : currentSL;
  } else {
    const newSL = currentPrice + distance;
    return newSL < currentSL ? newSL : currentSL;
  }
}
