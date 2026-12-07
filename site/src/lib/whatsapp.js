import { perfil } from '../dados/perfil'

export const linkWhatsApp = (texto) => `https://wa.me/${perfil.whatsapp}?text=${encodeURIComponent(texto)}`

export function mensagemInicial(para) {
  return para
    ? `Oi, Yan! Sou da ${para}. Vi a apresentação que você mandou e quero conversar sobre o site.`
    : 'Oi, Yan! Vi o seu site e quero conversar sobre um site para a minha empresa.'
}

export function mensagemDoProjeto(nome, para) {
  const quem = para ? ` Sou da ${para}.` : ''
  return `Oi, Yan! Vi o projeto ${nome} no seu site e quero algo assim para a minha empresa.${quem}`
}
