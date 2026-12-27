// Testlerde gerçek Claude yerine geçer; token harcamaz.
let g = ''; for await (const d of process.stdin) g += d;
const a = process.argv.slice(2), yaz = (o) => console.log(JSON.stringify(o));
if (g.includes('BEKLE')) await new Promise((r) => setTimeout(r, 60000));
const mudur = a.includes('--system-prompt');
if (!mudur) yaz({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Read', input: { file_path: '/x/CLAUDE.md' } }] } });
yaz({ type: 'result', is_error: g.includes('PATLA'), result: mudur ? '```json\n{"ozet":"tamam","adimlar":[{"birim":"calisan-1","gorev":"yap"},{"birim":"calisan-2","gorev":"devam"}]}\n```' : `${process.cwd().split(/[\\/]/).pop()}: ${g}`, session_id: 's1', usage: { input_tokens: 10, output_tokens: 5 }, total_cost_usd: 0.01 });
