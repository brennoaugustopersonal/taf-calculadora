# Calculadora TAF 🏃💪🏊

Calculadora gratuita e open source para preparar o **TAF (Teste de Aptidão Física)**
de concursos públicos: pace de corrida, tempo alvo com parciais, distância no tempo,
progressão semanal de barra fixa / flexão / abdominal e pace de natação.

> ⚠️ **As tabelas de referência deste projeto são apenas EXEMPLOS genéricos.**
> Mínimos, pontuação e formato dos testes variam por concurso, cargo, sexo e idade.
> **Verifique sempre o edital oficial do seu concurso.**

## Como usar (página)

Sirva a pasta com qualquer servidor estático e abra no navegador:

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

Ou publique a pasta no GitHub Pages (Settings → Pages → branch `main`, pasta raiz) —
a página é 100% estática, sem backend e sem coleta de dados.

## Como usar (biblioteca)

Zero dependências, ES modules, Node ≥ 18 ou navegador moderno:

```js
import {
  parseTime, runningPace, targetPace,
  progressionPlan, swimPace,
} from "./src/taf.js";

runningPace({ timeSeconds: parseTime("12:00"), distanceMeters: 2400 });
// { paceSecPerKm: 300, paceFormatted: "5:00", speedKmh: 12, speedMs: 3.33 }

targetPace({ targetTimeSeconds: parseTime("12:00"), distanceMeters: 3000 });
// pace alvo 4:00/km + parciais a cada 1 km

progressionPlan({ currentReps: 2, targetReps: 10, weeks: 8 });
// meta de repetições semana a semana, terminando exatamente no alvo

swimPace({ timeSeconds: 45, distanceMeters: 50 });
// { paceSecPer100m: 90, paceFormatted: "1:30", ... }
```

### API

| Função | O que faz |
|---|---|
| `parseTime("mm:ss" \| "hh:mm:ss" \| segundos)` | Converte tempo para segundos |
| `formatTime(segundos)` / `formatPace(segundos)` | Formata como `mm:ss` |
| `runningPace({timeSeconds, distanceMeters})` | Pace/km, km/h e m/s |
| `runningTimeForDistance({paceSecPerKm, distanceMeters})` | Tempo para uma distância |
| `runningDistanceForTime({paceSecPerKm, timeSeconds})` | Distância em um tempo |
| `targetPace({targetTimeSeconds, distanceMeters, splitMeters?})` | Pace alvo + parciais |
| `swimPace({timeSeconds, distanceMeters})` | Pace por 100 m |
| `swimTimeForDistance({paceSecPer100m, distanceMeters})` | Tempo de natação |
| `progressionPlan({currentReps, targetReps, weeks})` | Progressão semanal de repetições |
| `setsBreakdown({totalReps, sets})` | Divide repetições em séries |
| `EXAMPLE_REFERENCE_TABLES` | Tabelas **de exemplo** (não oficiais!) |
| `evaluateAgainstThresholds({value, thresholds, higherIsBetter?})` | Compara com faixas |

## Testes

```bash
npm test   # node --test, sem instalar nada
```

## Aviso

Ferramenta de planejamento, não prescrição de treino. Progrida no ritmo que seu corpo
tolerar, descanse e, em caso de dor, pare e procure um profissional de saúde.

---

# TAF Calculator (English)

Free, open-source calculator for Brazil's **TAF (physical fitness test)** used in public
service exams (*concursos*): running pace, target time with splits, distance-in-time,
weekly pull-up / push-up / sit-up progression, and swimming pace.

> ⚠️ **Reference tables in this project are generic EXAMPLES only.** Official minimums,
> scoring and test formats vary by exam, role, sex and age.
> **Always check your exam's official notice (*edital*).**

**Web page:** serve this folder with any static server (`python3 -m http.server 8000`)
or deploy it to GitHub Pages — fully static, no backend, no data collection.

**Library:** zero dependencies, ES modules, Node ≥ 18 or a modern browser.
See the API table above; function names are in English.

**Tests:** `npm test` (built-in `node:test`, nothing to install).

This is a planning aid, not a training prescription. Progress at a rate your body
tolerates, rest, and stop and seek professional advice if you feel pain.

## License / Licença

[MIT](LICENSE) © 2026 Brenno
