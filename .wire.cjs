const fs=require('fs');let s=fs.readFileSync('sim-events.js','utf8').replace(/\r\n/g,'\n');const rep=(a,b)=>{if(!s.includes(a))throw new Error('miss: '+a.slice(0,80));s=s.replace(a,b);};
for(const [fn,btn] of [['handleNav(dir)','true'],['handleAux(btn)','RESULT().press(btn)'],['handleCancel()','RESULT().press("b")'],['handleConfirm()','RESULT().press("a")']])
 rep(`    function ${fn} {\n      if (!active) return false;\n`,`    function ${fn} {\n      if (!active) return false;\n      if (active === "result") return ${btn};\n`);
rep(`    function close() {\n      closeDetail();\n      if (!active) return;\n`,`    function close() {\n      closeDetail();\n      if (!active) return;\n      if (active === "result") { RESULT().close(); active = null; return; }\n`);
rep(`    // ---------------------------------------------------------------- Y = card details`,`    // ---------------------------------------------------------------- Simulate Day Result (components/sim-result.js)
    // every choice returns its type + id here; the result page reads the type, picks its format and plays the numbers into the Hub
    const RESULT = () => window.MTX_SIM_RESULT;
    function showResult(type, id, ctx, snap) {
      if (!RESULT()) return;
      active = "result";
      const ok = RESULT().show({ type, id, ctx, snap }, { onClose: () => { if (active === "result") active = null; } });
      if (!ok) active = null;
    }

    // ---------------------------------------------------------------- Y = card details`);
rep("        const id = kind === \"mgr\" ? card.id : `${card.id}|${card.tier}|${card.li}`;\n","        const id = kind === \"mgr\" ? card.id : `${card.id}|${card.tier}|${card.li}`;\n        const snap = RESULT()?.snapshot();\n");
rep("          api.log(`${msg} (${mgr.role})`, \"action\");\n","          api.log(`${msg} (${mgr.role})`, \"action\");\n          showResult(\"manager\", id, {}, snap);\n");
rep("          api.log(`${msg} (Tier ${spon.tier})`, \"action\");\n","          api.log(`${msg} (Tier ${spon.tier})`, \"action\");\n          showResult(\"sponsor\", id, {}, snap);\n");
rep(`      const id = el.dataset.flowId;\n\n      if (active === "interview") {`,`      const id = el.dataset.flowId;\n      const snap = RESULT()?.snapshot();   // Hub values before anything is applied (the result ticks from them)\n      const cardHtml = el.outerHTML;\n\n      if (active === "interview") {`);
rep(`        const res = rows.length ? weighted(rows, r => r.w).lines.map(resultText).join(" · ") : "Confirmed";`,`        const rolled = rows.length ? weighted(rows, r => r.w).lines : [];\n        const res = rolled.length ? rolled.map(resultText).join(", ") : "Confirmed";\n        const q = question ? question.q : "";`);
rep("        api.toast(`Interview · ${id}: ${res}`);\n        api.log(`Interview \"${question ? question.q : \"\"}\" answered ${id}: ${res}`, \"action\");","        api.log(`Interview \"${q}\" answered ${id}: ${res}`, \"action\");\n        showResult(\"interview\", id, { lines: rolled, cardHtml, question: q }, snap);");
rep(`        const res = api.getScreen("media")?.replyToMention?.(+id);`,`        const reply = mention?.replies?.[+id];\n        const postHtml = api.$("#modalSocialPost .sp-post")?.outerHTML || "";\n        const tone = el.querySelector(".iv-choice__tag")?.textContent || reply?.tone || "";\n        const res = api.getScreen("media")?.replyToMention?.(+id);`);
rep("          api.toast(`Replied to @${res.handle} (${res.tone})${gain}`);\n          api.log(`Social reply to @${res.handle}: ${res.tone}`, \"action\");\n","          api.log(`Social reply to @${res.handle}: ${res.tone}${gain}`, \"action\");\n          const fx = reply?.fx || [0, 0];\n          const lines = [`${fx[0] < 0 ? \"-\" : \"+\"}${Math.abs(fx[0])} Followers`, `${fx[1] < 0 ? \"-\" : \"+\"}${Math.abs(fx[1])} RXP`];\n          showResult(\"post\", id, { lines, cardHtml, postHtml, tone, applied: true }, snap);\n");
rep("        api.toast(`${ev.name}${fx ? \": \" + fx : \"\"}`);\n","");
rep(": ${fx || \"no effect\"}`, \"action\");\n      }",": ${fx || \"no effect\"}`, \"action\");\n        showResult(\"event\", ev.id, { ev, variant: v }, snap);\n      }");
fs.writeFileSync('sim-events.js',s.replace(/\n/g,'\r\n'));console.log('ok');
