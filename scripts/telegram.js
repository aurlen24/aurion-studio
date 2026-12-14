// GitHub Pages serves static files. Prepare an editable message on the device.
;(() => {
  const request = document.getElementById('requestForm')
  const result = document.getElementById('received')
  const submit = request.querySelector('[type=submit]')
  const hint = document.createElement('p')
  hint.style.fontSize = '14px'
  hint.textContent = 'Проверьте текст заявки и отправьте его в чате с менеджером. Данные останутся на этом устройстве до отправки.'
  request.querySelector('.consent').replaceWith(hint)
  submit.textContent = 'Подготовить заявку →'

  request.onsubmit = event => {
    event.preventDefault()
    const {client,reply,idea} = request.elements
    const name = client.value.trim()
    const contact = reply.value.trim()
    const error = document.getElementById('formError')
    if(!name || !validContact(contact)){
      error.textContent = 'Укажите имя и телефон с кодом страны, почту или Telegram в формате @username.'
      return
    }
    error.textContent = ''
    const x = quote(bag)
    const draft = document.createElement('textarea')
    draft.rows = 8
    draft.setAttribute('aria-label','Текст сообщения для Telegram')
    draft.value = [
      'Здравствуйте! Хочу обсудить проект с AURION STUDIO.',
      name + ' · ' + contact,
      idea.value.trim(),
      ...x.lines.map(l => (l.example ? 'Пример — ' : '• ') + l.name + (l.q>1?' × '+l.q:'')),
      ...summaryText(x)
    ].filter(Boolean).join('\n')
    const instructions = document.createElement('p')
    instructions.textContent = 'Скопируйте текст и вставьте его в чат с менеджером. Заявка пока не отправлена.'
    const copy = document.createElement('button')
    copy.className = 'cta'
    copy.textContent = 'Скопировать'
    copy.type = 'button'
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(draft.value)
        copy.textContent = 'Скопировано'
        instructions.textContent = 'Откройте Telegram, вставьте текст в чат и нажмите «Отправить».'
      } catch {
        draft.focus()
        draft.select()
        instructions.textContent = 'Скопируйте выделенный текст вручную и вставьте его в Telegram.'
      }
    }
    draft.oninput = () => { copy.textContent='Скопировать' }
    const chat = document.createElement('a')
    chat.href = 'https://t.me/aurlen'
    chat.rel = 'noopener noreferrer'
    chat.target = '_blank'
    chat.textContent = 'Открыть Telegram ↗'
    chat.style.color = 'var(--o)'
    const back = document.createElement('button')
    back.type = 'button'
    back.textContent = '← К форме'
    back.onclick = () => {result.hidden=true;request.hidden=false}
    const actions = document.createElement('div')
    actions.className='actions'
    actions.append(copy,chat,back)
    result.replaceChildren(draft,instructions,actions)
    request.hidden = true
    result.hidden = false
    document.getElementById('brief').scrollTop = 0
    draft.focus()
  }
})()
