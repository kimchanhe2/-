import { useEffect, useState } from 'react'

const CATS = [
  { name: '일반 물품', rate: 8 },
  { name: '의류·신발', rate: 13 },
  { name: '화장품', rate: 6.5 },
  { name: '서적', rate: 0 },
]

export default function App() {
  const [price, setPrice] = useState(120)
  const [ship, setShip] = useState(15)
  const [rate, setRate] = useState(1400)
  const [rateMsg, setRateMsg] = useState('환율 불러오는 중...')
  const [us, setUs] = useState(true)
  const [cat, setCat] = useState(0)
  const [local, setLocal] = useState(250000)

  useEffect(() => {
    fetch('https://open.er-api.com/v6/latest/USD')
      .then(r => r.json())
      .then(d => { if (d.rates?.KRW) { setRate(Math.round(d.rates.KRW)); setRateMsg('실시간 환율 적용됨 (직접 수정 가능)') } })
      .catch(() => setRateMsg('환율을 못 불러왔어요. 직접 입력해 주세요.'))
  }, [])

  const limit = us ? 200 : 150
  const exempt = price <= limit
  const base = (price + ship) * rate
  const dutyRate = CATS[cat].rate
  const duty = exempt ? 0 : base * dutyRate / 100
  const vat = exempt ? 0 : (base + duty) * 0.1
  const taxRaw = duty + vat
  const tax = taxRaw < 10000 ? 0 : taxRaw
  const total = (price + ship) * rate + tax
  const won = (n: number) => Math.round(n).toLocaleString() + '원'
  const diff = local - total

  return (
    <div className="wrap">
      <h1>📦 직구 총비용 계산기</h1>
      <p className="sub">상품가를 넣으면 관세·부가세까지 합친 진짜 가격을 알려 드려요.</p>

      <div className="card">
        <div className="row"><input type="number" value={price} onChange={e => setPrice(Number(e.target.value))} title="상품가(달러)" />
          <input type="number" value={ship} onChange={e => setShip(Number(e.target.value))} title="배송비(달러)" /></div>
        <p className="note">왼쪽: 상품가($) · 오른쪽: 해외 배송비($)</p>
        <div className="row"><input type="number" value={rate} onChange={e => setRate(Number(e.target.value))} title="환율" />
          <input type="number" value={local} onChange={e => setLocal(Number(e.target.value))} title="국내 최저가(원)" /></div>
        <p className="note">왼쪽: 환율(원/$) · 오른쪽: 국내 최저가(원, 비교용) — {rateMsg}</p>
        <div className="row">
          <select value={us ? 'us' : 'etc'} onChange={e => setUs(e.target.value === 'us')}>
            <option value="us">미국에서 발송 (면세 $200)</option><option value="etc">그 외 국가 (면세 $150)</option></select>
          <select value={cat} onChange={e => setCat(Number(e.target.value))}>
            {CATS.map((c, i) => <option key={c.name} value={i}>{c.name} (관세 {c.rate}%)</option>)}</select>
        </div>
      </div>

      <div className="card">
        <div className="note">최종 예상 결제액</div>
        <div className="big">{won(total)}</div>
        <p>{exempt ? `✅ 면세예요! 한도까지 $${(limit - price).toFixed(2)} 남았어요.`
          : `⚠️ 면세 한도($${limit})를 $${(price - limit).toFixed(2)} 넘어 세금이 붙어요.`}</p>
        <table><tbody>
          <tr><td>물품+배송비</td><td>{won(base)}</td></tr>
          <tr><td>관세</td><td>{won(taxRaw < 10000 ? 0 : duty)}</td></tr>
          <tr><td>부가세(10%)</td><td>{won(taxRaw < 10000 ? 0 : vat)}</td></tr>
        </tbody></table>
        {!exempt && taxRaw > 0 && taxRaw < 10000 && <p className="note">세금 합계가 1만원 미만이라 징수되지 않아요.</p>}
        <p>{diff > 0 ? `💰 국내 최저가보다 ${won(diff)} 저렴해요. 직구가 이득!` : `🛒 국내 최저가가 ${won(-diff)} 더 저렴해요. 국내 구매를 추천해요.`}</p>
        <p className="note">관세율·면세 기준은 바뀔 수 있어 관세청에서 기준일 확인이 필요해요. 참고용 계산이에요.</p>
      </div>

      <div className="card"><b>📢 제휴 영역</b>
        <p className="note">직구몰·배송대행지 할인 배너 자리 (서비스 출시 후 연동)</p></div>
    </div>
  )
}
