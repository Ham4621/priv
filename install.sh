#!/bin/bash

echo "🚀 Instalando Lucidbot to N8N Exporter..."

# Verificar si Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no está instalado. Por favor instala Node.js 16+ primero."
    echo "Visita: https://nodejs.org/"
    exit 1
fi

# Verificar versión de Node.js
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ Se requiere Node.js 16 o superior. Versión actual: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detectado"

# Instalar dependencias
echo "📦 Instalando dependencias..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencias instaladas correctamente"
else
    echo "❌ Error al instalar dependencias"
    exit 1
fi

# Crear archivo de configuración de ejemplo
echo "⚙️ Creando archivo de configuración..."
cat > .env.example << EOF
# Configuración de WhatsApp Business API
WHATSAPP_ACCESS_TOKEN=tu_token_de_acceso_aqui
WHATSAPP_PHONE_NUMBER_ID=tu_id_de_numero_aqui

# Configuración de N8N (opcional)
N8N_WEBHOOK_URL=https://tu-n8n-instance.com/webhook
EOF

echo "✅ Archivo .env.example creado"

# Crear script de inicio
cat > start.sh << 'EOF'
#!/bin/bash
echo "🚀 Iniciando Lucidbot to N8N Exporter..."
echo "📱 Abre tu navegador en: http://localhost:3000"
echo "🛑 Presiona Ctrl+C para detener el servidor"
npm run dev
EOF

chmod +x start.sh

echo "✅ Script de inicio creado"

echo ""
echo "🎉 ¡Instalación completada!"
echo ""
echo "📋 Próximos pasos:"
echo "1. Copia .env.example a .env y configura tus credenciales de WhatsApp"
echo "2. Ejecuta: ./start.sh"
echo "3. Abre tu navegador en: http://localhost:3000"
echo ""
echo "📚 Documentación completa en README.md"
echo ""
echo "🔗 Enlaces útiles:"
echo "- WhatsApp Business API: https://developers.facebook.com/docs/whatsapp"
echo "- N8N: https://docs.n8n.io/"
echo ""