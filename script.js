const GAS_URL = "https://script.google.com/macros/s/AKfycbxcrCXczRDwcr2xTv72IH5JaNKC2Ftfg6Sh7BLXSG2rk48gVLrmtR7qaq8x2OHMW4ms6Q/exec"
const TOKEN = "secret123"

const beep = new Audio("https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg")

let lastScan = ""
let isProcessing = false // ←連打防止

const scanner = new Html5QrcodeScanner(
  "reader",
  { fps:10, qrbox:250 }
)

scanner.render(onScanSuccess)

// QR読み取り成功
function onScanSuccess(decodedText){

  if(isProcessing) return
  if(decodedText === lastScan) return

  lastScan = decodedText
  checkTicket(decodedText)
}

// 手入力
function manualCheck(){
  const id = document.getElementById("manualInput").value.trim()
  if(id === "") return
  checkTicket(id)
}

// チケット確認
function checkTicket(id){

  isProcessing = true

  const result = document.getElementById("result")
  result.innerHTML = "照合中..."
  result.style.background = "lightgray"

  fetch(GAS_URL + "?id=" + encodeURIComponent(id) + "&token=" + TOKEN)
  .then(res => res.text())
  .then(text => {
    showResult(text)
    addLog(id + " → " + text)
  })
  .catch(err => {
    console.error(err)
    showResult("ERROR")
  })
  .finally(() => {
    setTimeout(() => {
      isProcessing = false
    }, 1500) // ←次の読み取りまで少し待つ
  })
}

// 結果表示
function showResult(text){

  const result = document.getElementById("result")

  beep.play().catch(()=>{}) // エラー防止

  if(text === "OK"){
    result.innerHTML = "受付完了"
    result.style.background = "lightgreen"
  }
  else if(text === "ALREADY"){
    result.innerHTML = "すでに受付済み"
    result.style.background = "orange"
  }
  else if(text === "NG"){
    result.innerHTML = "チケット無効"
    result.style.background = "red"
  }
  else{
    result.innerHTML = "通信エラー"
    result.style.background = "gray"
  }
}

// ログ
function addLog(message){
  const log = document.getElementById("log")
  const li = document.createElement("li")
  li.innerText = message
  log.prepend(li)
}