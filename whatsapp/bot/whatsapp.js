// Between WhatsApp's own form and the bot's. Checked against Meta's pages on webhooks, reply buttons, list messages and business-scoped user IDs.
const OLD = 10 * 60;           // seconds. WhatsApp sends a message again for up to seven days when the server didn't answer; nobody waits that long.

// What came in: [{ id, who, what }]. who is how to write back; what is what bot.js takes. Notes about delivery and messages in groups are left out.
export function read(body, phone, now = Date.now() / 1000) {
  const all = [];
  for (const entry of body?.entry ?? []) for (const { field, value } of entry.changes ?? []) {
    if (field !== 'messages' || value?.metadata?.phone_number_id !== phone) continue;
    for (const m of value.messages ?? []) {
      if (m.group_id || now - Number(m.timestamp) > OLD || m.type === 'reaction' || m.type === 'system') continue;
      const who = m.from ? { to: m.from } : m.from_user_id ? { recipient: m.from_user_id } : undefined; if (!who || !m.id) continue;
      const pressed = m.interactive?.button_reply ?? m.interactive?.list_reply;
      all.push({ id: m.id, who, what: pressed ? { press: String(pressed.id) } : m.type === 'text' ? { text: String(m.text?.body ?? '').slice(0, 500) } : {} });
    }
  }
  return all;
}

// The bot's answer, as WhatsApp wants it.
export function write(a, who) {
  const head = { messaging_product: 'whatsapp', recipient_type: 'individual', ...who };
  if (a.list) return { ...head, type: 'interactive', interactive: { type: 'list', body: { text: a.text }, action: { button: a.list.title, sections: [{ title: a.list.title, rows: a.list.rows.map(r => ({ id: r.id, title: r.title, ...(r.says ? { description: r.says } : {}) })) }] } } };
  if (a.buttons?.length) return { ...head, type: 'interactive', interactive: { type: 'button', body: { text: a.text }, action: { buttons: a.buttons.map(reply => ({ type: 'reply', reply })) } } };
  return { ...head, type: 'text', text: { body: a.text } };
}
