# 🚀 Guía Rápida: Construir y Exportar Flujos

## ⚡ 3 Pasos para Crear tu Bot de WhatsApp

### 1️⃣ Construir el Flujo (5 minutos)

```bash
# Instalar dependencias
npm install

# Iniciar el constructor
npm run dev
```

Abre http://localhost:3000 en tu navegador.

**En el constructor:**
1. Arrastra nodos desde el panel izquierdo
2. Conéctalos entre sí
3. Haz clic en cada nodo para configurarlo
4. Agrega tu mensaje y botones

**Ejemplo rápido:**
- Nodo 1: Mensaje de Bienvenida
- Nodo 2: Botones con opciones
- Nodo 3: Respuesta según selección

### 2️⃣ Exportar a N8N (1 minuto)

1. Click en la pestaña **"📤 Exportar a N8N"**
2. Selecciona **"Código N8N (Nodo Code)"**
3. Click en **"✨ Generar Código"**
4. Click en **"📋 Copiar"**

¡Listo! Tienes el código para N8N.

### 3️⃣ Usar en N8N (3 minutos)

**En N8N:**

1. Crea un nuevo workflow
2. Agrega un nodo **"Webhook"**
   - Path: `/whatsapp`
3. Agrega un nodo **"Code"**
   - Pega el código copiado
4. Agrega un nodo **"HTTP Request"**
   - Method: POST
   - URL: `https://graph.facebook.com/v18.0/TU_PHONE_ID/messages`
   - Header: `Authorization: Bearer TU_TOKEN`
   - Body: `{{ $json }}`

5. Activa el workflow

¡Tu bot ya está funcionando! 🎉

## 📱 Configuración de WhatsApp (Primera vez)

Si es tu primera vez, necesitas:

1. **Crear app en Meta:**
   - Ve a https://developers.facebook.com/
   - Crea una app de negocio
   - Agrega producto "WhatsApp"

2. **Obtener credenciales:**
   - Phone Number ID: En "API Setup"
   - Access Token: En "API Setup" (temporal o permanente)

3. **Configurar webhook:**
   - URL: Tu URL de N8N
   - Verify Token: Un token secreto que tú elijas

Ver [Guía completa de configuración](examples/ejemplo-whatsapp-api-setup.md)

## 🎯 Ejemplos Listos para Usar

### Bot de Ventas Simple

```javascript
// Nodo 1: Bienvenida
"¡Hola! Bienvenido a nuestra tienda 🛍️"

// Nodo 2: Botones
Mensaje: "¿Qué te gustaría hacer?"
Botones:
  - "Ver productos"
  - "Ver ofertas"
  - "Contactar vendedor"
```

### Bot de Soporte

```javascript
// Nodo 1: Menú
Mensaje: "¿Cómo puedo ayudarte?"
Botones:
  - "Problema técnico"
  - "Consulta general"
  - "Hablar con agente"
```

## 💡 Tips Rápidos

### ✅ Hacer
- Mantén los botones cortos (max 20 chars)
- Usa máximo 3 botones por mensaje
- Agrega delays entre mensajes (más natural)
- Usa emojis para hacer atractivo

### ❌ Evitar
- Más de 3 botones (WhatsApp no lo permite)
- Textos muy largos en botones
- Enviar muchos mensajes seguidos sin delay
- Olvidar configurar el webhook

## 🔧 Solución Rápida de Problemas

| Problema | Solución |
|----------|----------|
| Botones no aparecen | Verifica que usas WhatsApp Business API, no WhatsApp normal |
| Error 401 | Tu Access Token está mal o expiró |
| Webhook no funciona | Verifica que la URL sea pública y accesible |
| Mensaje no llega | Revisa el formato JSON, debe ser exacto |

## 📚 Siguiente Nivel

Una vez que domines lo básico:

1. **Añade IA**: Integra ChatGPT para respuestas inteligentes
2. **Base de datos**: Guarda conversaciones en Postgres
3. **CRM**: Conecta con Salesforce/HubSpot
4. **Analytics**: Trackea métricas y conversiones
5. **Multi-idioma**: Detecta y responde en varios idiomas

## 🎓 Recursos

- 📖 [README completo](README.md)
- 🛍️ [Ejemplo: Bot de Ventas](examples/ejemplo-bot-ventas.md)
- 🎧 [Ejemplo: Bot de Soporte](examples/ejemplo-bot-soporte.md)
- 📱 [Configuración WhatsApp API](examples/ejemplo-whatsapp-api-setup.md)

## 🆘 Ayuda

¿Necesitas ayuda? Revisa:

1. Los ejemplos en la carpeta `/examples`
2. El README principal
3. La documentación oficial de WhatsApp API
4. Los logs de N8N en modo debug

---

**¡Empieza ahora y crea tu bot en menos de 10 minutos!** 🚀
