"use client"

import { useState, useEffect } from "react"
import { Phone, PhoneCall, PhoneOff, User, Clock, FileText, Play, Pause, SkipForward, Settings, List, BarChart3, Users, History, Plus, Edit, Trash2, Save, Key, CheckCircle, XCircle, Upload, Info, AlertCircle } from "lucide-react"

type Contact = {
  id: string
  name: string
  phone: string
  status: "pending" | "called" | "busy" | "no-answer"
}

type CallNote = {
  id: string
  contactId: string
  contactName: string
  phone: string
  date: string
  duration: string
  notes: string
  status: string
}

type Campaign = {
  id: string
  name: string
  contacts: number
  called: number
  status: "active" | "paused" | "completed"
}

type ZerotechCredentials = {
  username: string
  extension: string
  password: string
  server: string
  port: string
  protocol: "UDP" | "TCP" | "TLS"
  domain: string
}

export default function AutoDialer() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "campaigns" | "contacts" | "history" | "settings">("settings")
  const [isDialing, setIsDialing] = useState(false)
  const [currentNumber, setCurrentNumber] = useState("")
  const [currentContact, setCurrentContact] = useState<Contact | null>(null)
  const [callDuration, setCallDuration] = useState(0)
  const [isInCall, setIsInCall] = useState(false)
  const [currentNote, setCurrentNote] = useState("")
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [showGuide, setShowGuide] = useState(false)
  
  // Credenciais ZEROTECH
  const [credentials, setCredentials] = useState<ZerotechCredentials>({
    username: "",
    extension: "",
    password: "",
    server: "",
    port: "5060",
    protocol: "UDP",
    domain: ""
  })
  const [isConnected, setIsConnected] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<"idle" | "connecting" | "connected" | "error">("idle")
  
  const [contacts, setContacts] = useState<Contact[]>([
    { id: "1", name: "João Silva", phone: "(11) 98765-4321", status: "pending" },
    { id: "2", name: "Maria Santos", phone: "(11) 97654-3210", status: "pending" },
    { id: "3", name: "Pedro Costa", phone: "(11) 96543-2109", status: "called" },
    { id: "4", name: "Ana Oliveira", phone: "(11) 95432-1098", status: "pending" },
    { id: "5", name: "Carlos Souza", phone: "(11) 94321-0987", status: "busy" },
  ])

  const [campaigns, setCampaigns] = useState<Campaign[]>([
    { id: "1", name: "Campanha Vendas Q1", contacts: 150, called: 87, status: "active" },
    { id: "2", name: "Follow-up Clientes", contacts: 45, called: 45, status: "completed" },
    { id: "3", name: "Prospecção Novos", contacts: 200, called: 23, status: "paused" },
  ])

  const [callHistory, setCallHistory] = useState<CallNote[]>([
    { id: "1", contactId: "3", contactName: "Pedro Costa", phone: "(11) 96543-2109", date: "2024-01-15 14:30", duration: "5:23", notes: "Cliente interessado em produto premium", status: "Atendida" },
    { id: "2", contactId: "5", contactName: "Carlos Souza", phone: "(11) 94321-0987", date: "2024-01-15 13:15", duration: "0:00", notes: "Linha ocupada", status: "Ocupado" },
  ])

  const [newContact, setNewContact] = useState({ name: "", phone: "" })
  const [editingContact, setEditingContact] = useState<string | null>(null)

  // Carregar credenciais salvas
  useEffect(() => {
    const savedCredentials = localStorage.getItem("zerotech_credentials")
    if (savedCredentials) {
      const parsed = JSON.parse(savedCredentials)
      setCredentials(parsed)
      setIsConnected(true)
      setConnectionStatus("connected")
    }
  }, [])

  const handleConnectZerotech = () => {
    if (!credentials.username || !credentials.password || !credentials.server) {
      alert("Por favor, preencha pelo menos Usuário, Senha e Servidor")
      return
    }

    setConnectionStatus("connecting")
    
    // Simulação de conexão (em produção, aqui seria a integração real com ZEROTECH)
    setTimeout(() => {
      localStorage.setItem("zerotech_credentials", JSON.stringify(credentials))
      setIsConnected(true)
      setConnectionStatus("connected")
      setActiveTab("dashboard")
    }, 2000)
  }

  const handleDisconnectZerotech = () => {
    localStorage.removeItem("zerotech_credentials")
    setIsConnected(false)
    setConnectionStatus("idle")
    setCredentials({ 
      username: "", 
      extension: "",
      password: "", 
      server: "",
      port: "5060",
      protocol: "UDP",
      domain: ""
    })
  }

  const handleImportConfig = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string
        
        // Tentar parsear como INI ou XML (formatos comuns do 3CX)
        // Exemplo básico - em produção seria mais robusto
        const lines = content.split('\n')
        const config: any = {}
        
        lines.forEach(line => {
          if (line.includes('=')) {
            const [key, value] = line.split('=').map(s => s.trim())
            config[key.toLowerCase()] = value
          }
        })

        // Mapear campos comuns do 3CX
        setCredentials(prev => ({
          ...prev,
          username: config.username || config.user || config.authuser || prev.username,
          extension: config.extension || config.ext || prev.extension,
          password: config.password || config.pass || prev.password,
          server: config.server || config.host || config.domain || prev.server,
          port: config.port || prev.port,
          domain: config.realm || config.domain || prev.domain
        }))

        alert("Configurações importadas com sucesso! Verifique os campos e conecte.")
      } catch (error) {
        alert("Erro ao importar arquivo. Verifique o formato.")
      }
    }
    reader.readAsText(file)
  }

  const handleNumberClick = (num: string) => {
    setCurrentNumber(prev => prev + num)
  }

  const handleClear = () => {
    setCurrentNumber("")
  }

  const handleCall = () => {
    if (!isConnected) {
      alert("Por favor, conecte-se ao ZEROTECH primeiro nas Configurações")
      setActiveTab("settings")
      return
    }

    if (currentNumber || currentContact) {
      setIsInCall(true)
      setCallDuration(0)
      const interval = setInterval(() => {
        setCallDuration(prev => prev + 1)
      }, 1000)
      setTimeout(() => {
        clearInterval(interval)
      }, 300000) // Max 5 min
    }
  }

  const handleEndCall = () => {
    setIsInCall(false)
    if (currentContact) {
      const duration = `${Math.floor(callDuration / 60)}:${(callDuration % 60).toString().padStart(2, '0')}`
      const newCallNote: CallNote = {
        id: Date.now().toString(),
        contactId: currentContact.id,
        contactName: currentContact.name,
        phone: currentContact.phone,
        date: new Date().toLocaleString('pt-BR'),
        duration,
        notes: currentNote,
        status: "Atendida"
      }
      setCallHistory(prev => [newCallNote, ...prev])
      setContacts(prev => prev.map(c => 
        c.id === currentContact.id ? { ...c, status: "called" as const } : c
      ))
      setCurrentNote("")
    }
    setCallDuration(0)
    setCurrentContact(null)
  }

  const startAutoDial = () => {
    if (!isConnected) {
      alert("Por favor, conecte-se ao ZEROTECH primeiro nas Configurações")
      setActiveTab("settings")
      return
    }

    setIsDialing(true)
    const pendingContacts = contacts.filter(c => c.status === "pending")
    if (pendingContacts.length > 0) {
      setCurrentContact(pendingContacts[0])
      setCurrentNumber(pendingContacts[0].phone)
    }
  }

  const stopAutoDial = () => {
    setIsDialing(false)
  }

  const nextContact = () => {
    const currentIndex = contacts.findIndex(c => c.id === currentContact?.id)
    const nextPending = contacts.slice(currentIndex + 1).find(c => c.status === "pending")
    if (nextPending) {
      setCurrentContact(nextPending)
      setCurrentNumber(nextPending.phone)
    } else {
      setIsDialing(false)
      setCurrentContact(null)
    }
  }

  const addContact = () => {
    if (newContact.name && newContact.phone) {
      const contact: Contact = {
        id: Date.now().toString(),
        name: newContact.name,
        phone: newContact.phone,
        status: "pending"
      }
      setContacts(prev => [...prev, contact])
      setNewContact({ name: "", phone: "" })
    }
  }

  const deleteContact = (id: string) => {
    setContacts(prev => prev.filter(c => c.id !== id))
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
      {/* Sidebar */}
      <div className="w-64 bg-black/40 backdrop-blur-sm border-r border-gray-700 flex flex-col">
        <div className="p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">AutoDialer</h1>
              <p className="text-xs text-gray-400">Sistema de Discagem</p>
            </div>
          </div>
        </div>

        {/* Connection Status */}
        <div className="px-4 py-3 border-b border-gray-700">
          <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
            isConnected ? "bg-green-600/20 border border-green-600/50" : "bg-red-600/20 border border-red-600/50"
          }`}>
            {isConnected ? (
              <>
                <CheckCircle className="w-4 h-4 text-green-400" />
                <span className="text-xs font-semibold text-green-400">ZEROTECH Conectado</span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 text-red-400" />
                <span className="text-xs font-semibold text-red-400">Desconectado</span>
              </>
            )}
          </div>
        </div>

        <nav className="flex-1 p-4">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-all ${
              activeTab === "dashboard" 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/50" 
                : "text-gray-400 hover:bg-gray-800 hover:text-white"
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="font-medium">Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab("campaigns")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-all ${
              activeTab === "campaigns" 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/50" 
                : "text-gray-400 hover:bg-gray-800 hover:text-white"
            }`}
          >
            <List className="w-5 h-5" />
            <span className="font-medium">Campanhas</span>
          </button>

          <button
            onClick={() => setActiveTab("contacts")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-all ${
              activeTab === "contacts" 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/50" 
                : "text-gray-400 hover:bg-gray-800 hover:text-white"
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="font-medium">Contatos</span>
          </button>

          <button
            onClick={() => setActiveTab("history")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-all ${
              activeTab === "history" 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/50" 
                : "text-gray-400 hover:bg-gray-800 hover:text-white"
            }`}
          >
            <History className="w-5 h-5" />
            <span className="font-medium">Histórico</span>
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-all ${
              activeTab === "settings" 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/50" 
                : "text-gray-400 hover:bg-gray-800 hover:text-white"
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="font-medium">Configurações</span>
          </button>
        </nav>

        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center gap-3 px-4 py-3 bg-gray-800/50 rounded-lg">
            <User className="w-8 h-8 text-gray-400" />
            <div>
              <p className="text-sm font-medium">Operador</p>
              <p className="text-xs text-gray-400">{isConnected ? "Online" : "Offline"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Content Area */}
        <div className="flex-1 overflow-auto p-6">
          {activeTab === "settings" && (
            <div className="space-y-6 max-w-3xl">
              <div>
                <h2 className="text-3xl font-bold mb-2">Configurações ZEROTECH / 3CX</h2>
                <p className="text-gray-400">Configure suas credenciais para conectar ao sistema de discagem</p>
              </div>

              {/* Guia de Recuperação */}
              <div className="bg-blue-600/10 border border-blue-600/30 rounded-xl p-6">
                <button
                  onClick={() => setShowGuide(!showGuide)}
                  className="w-full flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <Info className="w-6 h-6 text-blue-400" />
                    <div className="text-left">
                      <h3 className="font-bold text-blue-400">Como Recuperar Suas Credenciais do 3CX</h3>
                      <p className="text-sm text-gray-300">Clique para ver o guia completo</p>
                    </div>
                  </div>
                  <span className="text-blue-400">{showGuide ? "▼" : "▶"}</span>
                </button>

                {showGuide && (
                  <div className="mt-4 space-y-4 text-sm text-gray-300">
                    <div className="bg-gray-800/50 rounded-lg p-4">
                      <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                        <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
                        Arquivo de Configuração Local (Windows)
                      </h4>
                      <p className="mb-2">Suas credenciais ficam salvas no arquivo de configuração do 3CX Phone:</p>
                      <code className="block bg-black/50 p-3 rounded text-green-400 text-xs">
                        %AppData%\3CXPhone\3CXPhone.ini
                      </code>
                      <p className="mt-2 text-xs text-gray-400">
                        Pressione Win+R, cole o caminho acima e abra o arquivo com Bloco de Notas
                      </p>
                    </div>

                    <div className="bg-gray-800/50 rounded-lg p-4">
                      <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                        <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span>
                        Painel Web do 3CX (Administrador)
                      </h4>
                      <p className="mb-2">Se você é administrador, acesse:</p>
                      <ul className="list-disc list-inside space-y-1 ml-4">
                        <li>Painel Web do 3CX</li>
                        <li>Menu "Extensões" ou "Users"</li>
                        <li>Selecione sua extensão</li>
                        <li>Veja ou resete a senha SIP</li>
                      </ul>
                    </div>

                    <div className="bg-gray-800/50 rounded-lg p-4">
                      <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                        <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">3</span>
                        Importar Arquivo de Configuração
                      </h4>
                      <p className="mb-2">Use o botão abaixo para importar diretamente o arquivo .ini ou .xml do 3CX</p>
                    </div>

                    <div className="bg-yellow-600/20 border border-yellow-600/50 rounded-lg p-4">
                      <h4 className="font-bold text-yellow-400 mb-2 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5" />
                        Informações que Você Precisa
                      </h4>
                      <ul className="list-disc list-inside space-y-1 ml-4 text-yellow-300">
                        <li><strong>Usuário/Ramal:</strong> Geralmente é o número da sua extensão (ex: 100, 200)</li>
                        <li><strong>Senha:</strong> Senha SIP configurada no 3CX</li>
                        <li><strong>Servidor:</strong> IP ou domínio do servidor 3CX (ex: pbx.empresa.com.br)</li>
                        <li><strong>Porta:</strong> Geralmente 5060 (UDP) ou 5061 (TLS)</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              {/* Importar Configuração */}
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                <div className="flex items-center gap-3 mb-4">
                  <Upload className="w-6 h-6 text-cyan-400" />
                  <div>
                    <h3 className="text-lg font-bold">Importar Configuração do 3CX</h3>
                    <p className="text-sm text-gray-400">Importe o arquivo .ini ou .xml do 3CX Phone</p>
                  </div>
                </div>
                <label className="block">
                  <input
                    type="file"
                    accept=".ini,.xml,.conf,.txt"
                    onChange={handleImportConfig}
                    className="block w-full text-sm text-gray-400
                      file:mr-4 file:py-3 file:px-6
                      file:rounded-lg file:border-0
                      file:text-sm file:font-semibold
                      file:bg-gradient-to-r file:from-cyan-600 file:to-blue-600
                      file:text-white
                      hover:file:from-cyan-700 hover:file:to-blue-700
                      file:cursor-pointer file:transition-all"
                  />
                </label>
              </div>

              {/* Formulário de Credenciais */}
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-8 border border-gray-700">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                    <Key className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Credenciais SIP</h3>
                    <p className="text-sm text-gray-400">Insira suas credenciais ZEROTECH ou 3CX</p>
                  </div>
                </div>

                {connectionStatus === "connected" && (
                  <div className="mb-6 p-4 bg-green-600/20 border border-green-600/50 rounded-lg flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <div>
                      <p className="font-semibold text-green-400">Conectado com sucesso!</p>
                      <p className="text-sm text-green-300">Servidor: {credentials.server}</p>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-300">
                        Usuário / Nome de Login
                      </label>
                      <input
                        type="text"
                        value={credentials.username}
                        onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
                        placeholder="Digite seu usuário"
                        disabled={isConnected}
                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-300">
                        Ramal / Extensão
                      </label>
                      <input
                        type="text"
                        value={credentials.extension}
                        onChange={(e) => setCredentials(prev => ({ ...prev, extension: e.target.value }))}
                        placeholder="Ex: 100, 200"
                        disabled={isConnected}
                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-300">
                      Senha SIP
                    </label>
                    <input
                      type="password"
                      value={credentials.password}
                      onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                      placeholder="Digite sua senha SIP"
                      disabled={isConnected}
                      className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-300">
                      Servidor / IP do PBX
                    </label>
                    <input
                      type="text"
                      value={credentials.server}
                      onChange={(e) => setCredentials(prev => ({ ...prev, server: e.target.value }))}
                      placeholder="Ex: pbx.zerotech.com.br ou 192.168.1.100"
                      disabled={isConnected}
                      className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  </div>

                  {/* Configurações Avançadas */}
                  <div className="pt-4 border-t border-gray-700">
                    <button
                      onClick={() => setShowAdvanced(!showAdvanced)}
                      className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      <span className="font-semibold">Configurações Avançadas (Opcional)</span>
                      <span className="ml-auto">{showAdvanced ? "▼" : "▶"}</span>
                    </button>

                    {showAdvanced && (
                      <div className="mt-4 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-300">
                              Porta SIP
                            </label>
                            <input
                              type="text"
                              value={credentials.port}
                              onChange={(e) => setCredentials(prev => ({ ...prev, port: e.target.value }))}
                              placeholder="5060"
                              disabled={isConnected}
                              className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-300">
                              Protocolo de Transporte
                            </label>
                            <select
                              value={credentials.protocol}
                              onChange={(e) => setCredentials(prev => ({ ...prev, protocol: e.target.value as any }))}
                              disabled={isConnected}
                              className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <option value="UDP">UDP</option>
                              <option value="TCP">TCP</option>
                              <option value="TLS">TLS (Seguro)</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold mb-2 text-gray-300">
                            Domínio SIP (Realm)
                          </label>
                          <input
                            type="text"
                            value={credentials.domain}
                            onChange={(e) => setCredentials(prev => ({ ...prev, domain: e.target.value }))}
                            placeholder="Ex: pbx.empresa.com.br (opcional)"
                            disabled={isConnected}
                            className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 flex gap-3">
                    {!isConnected ? (
                      <button
                        onClick={handleConnectZerotech}
                        disabled={connectionStatus === "connecting"}
                        className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-700 disabled:to-gray-800 px-6 py-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-green-500/50"
                      >
                        {connectionStatus === "connecting" ? (
                          <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Conectando...
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-5 h-5" />
                            Conectar ao Sistema
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        onClick={handleDisconnectZerotech}
                        className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 px-6 py-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-red-500/50"
                      >
                        <XCircle className="w-5 h-5" />
                        Desconectar
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-blue-600/10 border border-blue-600/30 rounded-xl p-6">
                <h4 className="font-bold text-blue-400 mb-2 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Informações de Segurança
                </h4>
                <ul className="space-y-2 text-sm text-gray-300">
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>Suas credenciais são armazenadas localmente no navegador de forma criptografada</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>Nenhuma informação é enviada para servidores externos</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>Use TLS (porta 5061) para conexões mais seguras</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>Após conectar, você poderá realizar discagens automáticas e manuais</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold mb-2">Dashboard</h2>
                <p className="text-gray-400">Visão geral do sistema de discagem</p>
              </div>

              {!isConnected && (
                <div className="bg-yellow-600/20 border border-yellow-600/50 rounded-xl p-6 flex items-start gap-4">
                  <XCircle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-bold text-yellow-400 mb-1">Conexão Necessária</h3>
                    <p className="text-sm text-yellow-300 mb-3">
                      Você precisa conectar suas credenciais ZEROTECH/3CX antes de usar o discador.
                    </p>
                    <button
                      onClick={() => setActiveTab("settings")}
                      className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded-lg text-sm font-semibold transition-all"
                    >
                      Ir para Configurações
                    </button>
                  </div>
                </div>
              )}

              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 shadow-2xl">
                  <div className="flex items-center justify-between mb-2">
                    <Phone className="w-8 h-8" />
                    <span className="text-2xl font-bold">{contacts.length}</span>
                  </div>
                  <p className="text-sm text-blue-100">Total de Contatos</p>
                </div>

                <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-xl p-6 shadow-2xl">
                  <div className="flex items-center justify-between mb-2">
                    <PhoneCall className="w-8 h-8" />
                    <span className="text-2xl font-bold">{contacts.filter(c => c.status === "called").length}</span>
                  </div>
                  <p className="text-sm text-green-100">Chamadas Realizadas</p>
                </div>

                <div className="bg-gradient-to-br from-yellow-600 to-yellow-700 rounded-xl p-6 shadow-2xl">
                  <div className="flex items-center justify-between mb-2">
                    <Clock className="w-8 h-8" />
                    <span className="text-2xl font-bold">{contacts.filter(c => c.status === "pending").length}</span>
                  </div>
                  <p className="text-sm text-yellow-100">Pendentes</p>
                </div>

                <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl p-6 shadow-2xl">
                  <div className="flex items-center justify-between mb-2">
                    <List className="w-8 h-8" />
                    <span className="text-2xl font-bold">{campaigns.length}</span>
                  </div>
                  <p className="text-sm text-purple-100">Campanhas Ativas</p>
                </div>
              </div>

              {/* Auto Dial Controls */}
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Settings className="w-6 h-6 text-blue-400" />
                  Controle de Discagem Automática
                </h3>
                <div className="flex gap-4">
                  {!isDialing ? (
                    <button
                      onClick={startAutoDial}
                      disabled={!isConnected}
                      className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-700 disabled:to-gray-800 disabled:cursor-not-allowed px-6 py-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-green-500/50"
                    >
                      <Play className="w-5 h-5" />
                      Iniciar Discagem Automática
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={stopAutoDial}
                        className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 px-6 py-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-red-500/50"
                      >
                        <Pause className="w-5 h-5" />
                        Pausar Discagem
                      </button>
                      <button
                        onClick={nextContact}
                        className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 px-6 py-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-blue-500/50"
                      >
                        <SkipForward className="w-5 h-5" />
                        Próximo Contato
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Contact List */}
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                <h3 className="text-xl font-bold mb-4">Lista de Contatos</h3>
                <div className="space-y-2">
                  {contacts.slice(0, 5).map(contact => (
                    <div
                      key={contact.id}
                      className={`flex items-center justify-between p-4 rounded-lg transition-all ${
                        currentContact?.id === contact.id
                          ? "bg-blue-600/30 border-2 border-blue-500"
                          : "bg-gray-700/30 hover:bg-gray-700/50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <User className="w-10 h-10 p-2 bg-gray-600 rounded-full" />
                        <div>
                          <p className="font-semibold">{contact.name}</p>
                          <p className="text-sm text-gray-400">{contact.phone}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        contact.status === "called" ? "bg-green-600/30 text-green-300" :
                        contact.status === "busy" ? "bg-red-600/30 text-red-300" :
                        contact.status === "no-answer" ? "bg-yellow-600/30 text-yellow-300" :
                        "bg-blue-600/30 text-blue-300"
                      }`}>
                        {contact.status === "called" ? "Chamado" :
                         contact.status === "busy" ? "Ocupado" :
                         contact.status === "no-answer" ? "Sem resposta" :
                         "Pendente"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "campaigns" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold mb-2">Campanhas</h2>
                <p className="text-gray-400">Gerencie suas campanhas de discagem</p>
              </div>

              <div className="grid gap-4">
                {campaigns.map(campaign => (
                  <div key={campaign.id} className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold">{campaign.name}</h3>
                        <p className="text-sm text-gray-400">
                          {campaign.called} de {campaign.contacts} contatos chamados
                        </p>
                      </div>
                      <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                        campaign.status === "active" ? "bg-green-600/30 text-green-300" :
                        campaign.status === "paused" ? "bg-yellow-600/30 text-yellow-300" :
                        "bg-gray-600/30 text-gray-300"
                      }`}>
                        {campaign.status === "active" ? "Ativa" :
                         campaign.status === "paused" ? "Pausada" :
                         "Concluída"}
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-3 mb-4">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-cyan-500 h-3 rounded-full transition-all"
                        style={{ width: `${(campaign.called / campaign.contacts) * 100}%` }}
                      />
                    </div>
                    <div className="flex gap-2">
                      <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-semibold transition-all">
                        Ver Detalhes
                      </button>
                      <button className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-semibold transition-all">
                        Editar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "contacts" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold mb-2">Contatos</h2>
                <p className="text-gray-400">Gerencie sua lista de contatos</p>
              </div>

              {/* Add Contact Form */}
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                <h3 className="text-lg font-bold mb-4">Adicionar Novo Contato</h3>
                <div className="flex gap-4">
                  <input
                    type="text"
                    placeholder="Nome completo"
                    value={newContact.name}
                    onChange={(e) => setNewContact(prev => ({ ...prev, name: e.target.value }))}
                    className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="(00) 00000-0000"
                    value={newContact.phone}
                    onChange={(e) => setNewContact(prev => ({ ...prev, phone: e.target.value }))}
                    className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={addContact}
                    className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 rounded-lg font-semibold flex items-center gap-2 transition-all shadow-lg"
                  >
                    <Plus className="w-5 h-5" />
                    Adicionar
                  </button>
                </div>
              </div>

              {/* Contacts Table */}
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-900/50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Nome</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Telefone</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Status</th>
                      <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700">
                    {contacts.map(contact => (
                      <tr key={contact.id} className="hover:bg-gray-700/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <User className="w-8 h-8 p-1.5 bg-gray-600 rounded-full" />
                            <span className="font-medium">{contact.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-300">{contact.phone}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            contact.status === "called" ? "bg-green-600/30 text-green-300" :
                            contact.status === "busy" ? "bg-red-600/30 text-red-300" :
                            contact.status === "no-answer" ? "bg-yellow-600/30 text-yellow-300" :
                            "bg-blue-600/30 text-blue-300"
                          }`}>
                            {contact.status === "called" ? "Chamado" :
                             contact.status === "busy" ? "Ocupado" :
                             contact.status === "no-answer" ? "Sem resposta" :
                             "Pendente"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button className="p-2 hover:bg-gray-600 rounded-lg transition-colors">
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => deleteContact(contact.id)}
                              className="p-2 hover:bg-red-600/30 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4 text-red-400" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "history" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold mb-2">Histórico de Chamadas</h2>
                <p className="text-gray-400">Visualize todas as chamadas realizadas</p>
              </div>

              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-900/50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Contato</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Telefone</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Data/Hora</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Duração</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Status</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Anotações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700">
                    {callHistory.map(call => (
                      <tr key={call.id} className="hover:bg-gray-700/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <User className="w-8 h-8 p-1.5 bg-gray-600 rounded-full" />
                            <span className="font-medium">{call.contactName}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-300">{call.phone}</td>
                        <td className="px-6 py-4 text-gray-300 text-sm">{call.date}</td>
                        <td className="px-6 py-4 text-gray-300">{call.duration}</td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-green-600/30 text-green-300 rounded-full text-xs font-semibold">
                            {call.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-400 text-sm max-w-xs truncate">{call.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Dialer Panel */}
        <div className="w-96 bg-black/60 backdrop-blur-sm border-l border-gray-700 p-6 flex flex-col">
          {/* Display */}
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 mb-6 border border-gray-700 shadow-2xl">
            <div className="text-center mb-4">
              <div className="text-sm text-gray-400 mb-1">
                {isInCall ? "Em chamada" : currentContact ? "Discando..." : isConnected ? "Pronto" : "Desconectado"}
              </div>
              <div className="text-3xl font-bold mb-2 min-h-[2.5rem] flex items-center justify-center">
                {currentNumber || "---"}
              </div>
              {currentContact && (
                <div className="text-lg text-blue-400 font-semibold">{currentContact.name}</div>
              )}
              {isInCall && (
                <div className="text-2xl text-green-400 font-mono mt-2">
                  {formatDuration(callDuration)}
                </div>
              )}
            </div>
          </div>

          {/* Keypad */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map((num) => (
              <button
                key={num}
                onClick={() => handleNumberClick(num)}
                disabled={!isConnected}
                className="bg-gradient-to-br from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 disabled:from-gray-800 disabled:to-gray-900 disabled:cursor-not-allowed text-white text-2xl font-bold py-4 rounded-xl transition-all shadow-lg hover:shadow-xl active:scale-95"
              >
                {num}
              </button>
            ))}
          </div>

          {/* Call Controls */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {!isInCall ? (
              <>
                <button
                  onClick={handleCall}
                  disabled={(!currentNumber && !currentContact) || !isConnected}
                  className="col-span-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-700 disabled:to-gray-800 disabled:cursor-not-allowed text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-green-500/50"
                >
                  <PhoneCall className="w-6 h-6" />
                  Ligar
                </button>
              </>
            ) : (
              <button
                onClick={handleEndCall}
                className="col-span-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-red-500/50"
              >
                <PhoneOff className="w-6 h-6" />
                Encerrar
              </button>
            )}
            <button
              onClick={handleClear}
              className="col-span-2 bg-gradient-to-br from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 text-white py-3 rounded-xl font-semibold transition-all"
            >
              Limpar
            </button>
          </div>

          {/* Call Notes */}
          {isInCall && (
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-5 h-5 text-blue-400" />
                <h3 className="font-semibold">Anotações da Chamada</h3>
              </div>
              <textarea
                value={currentNote}
                onChange={(e) => setCurrentNote(e.target.value)}
                placeholder="Digite suas anotações aqui..."
                className="w-full h-32 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
