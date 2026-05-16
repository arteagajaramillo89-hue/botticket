require('dotenv').config();

const {
Client,
GatewayIntentBits,
Events,
REST,
Routes,
SlashCommandBuilder,
EmbedBuilder,
ButtonBuilder,
ButtonStyle,
ActionRowBuilder,
PermissionsBitField,
ChannelType,
ModalBuilder,
TextInputBuilder,
TextInputStyle
} = require('discord.js');

const fetch = require('node-fetch');

// ===============================
// CONFIG
// ===============================

const TOKEN = process.env.TOKEN;

const CLIENT_ID = '1502514018462470144';
const GUILD_ID = '1476070479839236181';

const CANAL_BIENVENIDA = '1477479607371431968';
const CANAL_LOGS = '1476070481453908174';
const CANAL_AVATAR = '1503889335945138337';
const CANAL_WHITELIST = '1503904065166381199';

const ROL_NO_VERIFICADO = '1477431297893990602';
const ROL_VERIFICADO = '1476083524825125015';
const ROL_WHITELIST = '1503902918179557597';

// ===============================
// VARIABLES
// ===============================

const codigos = {};

// ===============================
// CLIENT
// ===============================

const client = new Client({
intents: [
GatewayIntentBits.Guilds,
GatewayIntentBits.GuildMessages,
GatewayIntentBits.MessageContent,
GatewayIntentBits.GuildMembers,
GatewayIntentBits.GuildVoiceStates
]
});

// ===============================
// COMANDOS
// ===============================

const commands = [

new SlashCommandBuilder()
.setName('clear')
.setDescription('Eliminar mensajes'),

new SlashCommandBuilder()
.setName('roblox')
.setDescription('Buscar avatar Roblox')
.addStringOption(option =>
option
.setName('usuario')
.setDescription('Usuario Roblox')
.setRequired(true)
),

new SlashCommandBuilder()
.setName('encuesta')
.setDescription('Crear encuesta')
.addStringOption(option =>
option
.setName('titulo')
.setDescription('Título')
.setRequired(true)
)
.addStringOption(option =>
option
.setName('mensaje')
.setDescription('Mensaje')
.setRequired(true)
),

new SlashCommandBuilder()
.setName('panelverificacion')
.setDescription('Enviar panel verificación'),

new SlashCommandBuilder()
.setName('paneltickets')
.setDescription('Enviar panel tickets'),

new SlashCommandBuilder()
.setName('panelwhitelist')
.setDescription('Enviar panel whitelist')
.addChannelOption(option =>
option
.setName('canal')
.setDescription('Canal')
.setRequired(true)
)

].map(cmd => cmd.toJSON());

// ===============================
// REGISTRAR COMANDOS
// ===============================

const rest = new REST({
version: '10'
}).setToken(TOKEN);

(async () => {

try {

console.log('⏳ Registrando comandos...');

await rest.put(
Routes.applicationGuildCommands(
CLIENT_ID,
GUILD_ID
),
{
body: commands
}
);

console.log('✅ Comandos registrados');

} catch (error) {

console.log(error);

}

})();

// ===============================
// READY
// ===============================

client.once(
Events.ClientReady,
() => {

console.log(
`✅ Conectado como ${client.user.tag}`
);

}
);

// ===============================
// BIENVENIDA
// ===============================

client.on(
Events.GuildMemberAdd,
async member => {

const rol =
member.guild.roles.cache.get(
ROL_NO_VERIFICADO
);

if (rol) {

await member.roles.add(rol)
.catch(() => {});

}

const canal =
member.guild.channels.cache.get(
CANAL_BIENVENIDA
);

if (!canal) return;

const embed =
new EmbedBuilder()
.setTitle('👋 Bienvenido')
.setDescription(
`${member}

Debes verificarte para acceder al servidor.`
)
.setColor('Blue');

await canal.send({
embeds: [embed]
});

}
);

// ===============================
// MODERACIÓN
// ===============================

client.on(
Events.MessageCreate,
async message => {

if (message.author.bot) return;

if (
message.content
.toLowerCase()
.includes('hijueputa')
) {

await message.delete()
.catch(() => {});

const aviso =
await message.channel.send(
`⚠️ ${message.author} no puede decir eso`
);

setTimeout(() => {

aviso.delete()
.catch(() => {});

}, 5000);

}

}
);

// ===============================
// INTERACCIONES
// ===============================

client.on(
Events.InteractionCreate,
async interaction => {

// ===============================
// SLASH COMMANDS
// ===============================

if (interaction.isChatInputCommand()) {

// CLEAR

if (
interaction.commandName ===
'clear'
) {

if (
!interaction.member.permissions.has(
PermissionsBitField.Flags.ManageMessages
)
) {

return interaction.reply({
content: '❌ Sin permisos',
ephemeral: true
});

}

await interaction.reply({
content: '🗑️ Eliminando mensajes...',
ephemeral: true
});

let ultimoMensaje;

while (true) {

const mensajes =
await interaction.channel.messages.fetch({
limit: 100,
before: ultimoMensaje
});

if (mensajes.size === 0) break;

for (const mensaje of mensajes.values()) {

await mensaje.delete()
.catch(() => {});

}

ultimoMensaje =
mensajes.last().id;

}

await interaction.followUp({
content: '✅ Chat limpiado',
ephemeral: true
});

}

// ROBLOX

if (
interaction.commandName ===
'roblox'
) {

const usuario =
interaction.options.getString(
'usuario'
);

try {

const response = await fetch(
'https://users.roblox.com/v1/usernames/users',
{
method: 'POST',
headers: {
'Content-Type': 'application/json'
},
body: JSON.stringify({
usernames: [usuario]
})
}
);

const data =
await response.json();

if (!data.data.length) {

return interaction.reply({
content:
'❌ Usuario no encontrado',
ephemeral: true
});

}

const userId =
data.data[0].id;

const avatar =
`https://www.roblox.com/headshot-thumbnail/image?userId=${userId}&width=420&height=420&format=png`;

const canal =
interaction.guild.channels.cache.get(
CANAL_AVATAR
);

const embed =
new EmbedBuilder()
.setTitle('🕹️ Avatar Roblox')
.setDescription(
`Usuario: ${usuario}`
)
.setImage(avatar)
.setColor('Blue');

await canal.send({
embeds: [embed]
});

await interaction.reply({
content:
'✅ Avatar enviado',
ephemeral: true
});

} catch (error) {

console.log(error);

await interaction.reply({
content:
'❌ Error buscando usuario',
ephemeral: true
});

}

}

// ENCUESTA

if (
interaction.commandName ===
'encuesta'
) {

const titulo =
interaction.options.getString(
'titulo'
);

const mensaje =
interaction.options.getString(
'mensaje'
);

const embed =
new EmbedBuilder()
.setTitle(`📢 ${titulo}`)
.setDescription(`||${mensaje}||`)
.setColor('Blue');

const encuesta =
await interaction.channel.send({
content: '@everyone',
embeds: [embed]
});

await encuesta.react('✅');
await encuesta.react('❌');

await interaction.reply({
content:
'✅ Encuesta enviada',
ephemeral: true
});

}

// PANEL VERIFICACION

if (
interaction.commandName ===
'panelverificacion'
) {

const boton =
new ButtonBuilder()
.setCustomId(
'verificar_usuario'
)
.setLabel(
'✅ Verifícate'
)
.setStyle(
ButtonStyle.Success
);

const fila =
new ActionRowBuilder()
.addComponents(boton);

const embed =
new EmbedBuilder()
.setTitle('🔒 Verificación')
.setDescription(
'Pulsa el botón para verificarte.'
)
.setColor('Blue');

await interaction.channel.send({
embeds: [embed],
components: [fila]
});

await interaction.reply({
content:
'✅ Panel enviado',
ephemeral: true
});

}

// PANEL TICKETS

if (
interaction.commandName ===
'paneltickets'
) {

const boton =
new ButtonBuilder()
.setCustomId(
'crear_ticket'
)
.setLabel(
'🎫 Crear Ticket'
)
.setStyle(
ButtonStyle.Primary
);

const fila =
new ActionRowBuilder()
.addComponents(boton);

const embed =
new EmbedBuilder()
.setTitle('🎫 Tickets')
.setDescription(
'Pulsa el botón para abrir ticket.'
)
.setColor('Blue');

await interaction.channel.send({
embeds: [embed],
components: [fila]
});

await interaction.reply({
content:
'✅ Panel tickets enviado',
ephemeral: true
});

}

// PANEL WHITELIST

if (
interaction.commandName ===
'panelwhitelist'
) {

const canal =
interaction.options.getChannel(
'canal'
);

const boton =
new ButtonBuilder()
.setCustomId(
'abrir_whitelist'
)
.setLabel(
'📋 Hacer whitelist'
)
.setStyle(
ButtonStyle.Success
);

const fila =
new ActionRowBuilder()
.addComponents(boton);

const embed =
new EmbedBuilder()
.setTitle('📋 Sistema Whitelist')
.setDescription(
'Pulsa el botón para enviar whitelist.'
)
.setColor('Blue');

await canal.send({
embeds: [embed],
components: [fila]
});

await interaction.reply({
content:
'✅ Panel whitelist enviado',
ephemeral: true
});

}

}

// ===============================
// BOTONES
// ===============================

if (interaction.isButton()) {

// VERIFICACIÓN

if (
interaction.customId ===
'verificar_usuario'
) {

const codigo =
Math.floor(
100000 +
Math.random() * 900000
).toString();

codigos[
interaction.user.id
] = codigo;

const logs =
interaction.guild.channels.cache.get(
CANAL_LOGS
);

if (logs) {

await logs.send(
`🔑 Código para ${interaction.user.tag}

${codigo}`
);

}

const modal =
new ModalBuilder()
.setCustomId(
'modal_verificacion'
)
.setTitle(
'Verificación'
);

const codigoInput =
new TextInputBuilder()
.setCustomId('codigo')
.setLabel(
'Ingresa el código'
)
.setStyle(
TextInputStyle.Short
)
.setRequired(true);

const fila =
new ActionRowBuilder()
.addComponents(
codigoInput
);

modal.addComponents(fila);

await interaction.showModal(modal);

}

// CREAR TICKET

if (
interaction.customId ===
'crear_ticket'
) {

const canal =
await interaction.guild.channels.create({
name:
`ticket-${interaction.user.username}`,
type:
ChannelType.GuildText
});

await canal.send({
content:
`🎫 Ticket creado para ${interaction.user}`
});

await interaction.reply({
content:
`✅ Ticket creado: ${canal}`,
ephemeral: true
});

}

// ABRIR WHITELIST

if (
interaction.customId ===
'abrir_whitelist'
) {

const modal =
new ModalBuilder()
.setCustomId(
'modal_whitelist'
)
.setTitle(
'Whitelist'
);

const nombre =
new TextInputBuilder()
.setCustomId('nombre')
.setLabel('Nombre RP')
.setStyle(TextInputStyle.Short)
.setRequired(true);

const edad =
new TextInputBuilder()
.setCustomId('edad')
.setLabel('Edad RP')
.setStyle(TextInputStyle.Short)
.setRequired(true);

const experiencia =
new TextInputBuilder()
.setCustomId('experiencia')
.setLabel('Experiencia')
.setStyle(TextInputStyle.Paragraph)
.setRequired(true);

const fila1 =
new ActionRowBuilder()
.addComponents(nombre);

const fila2 =
new ActionRowBuilder()
.addComponents(edad);

const fila3 =
new ActionRowBuilder()
.addComponents(experiencia);

modal.addComponents(
fila1,
fila2,
fila3
);

await interaction.showModal(modal);

}

// APROBAR WHITELIST

if (
interaction.customId.startsWith(
'aprobar_'
)
) {

try {

const userId =
interaction.customId.split('_')[1];

const miembro =
await interaction.guild.members.fetch(
userId
);

const rol =
interaction.guild.roles.cache.get(
ROL_WHITELIST
);

if (rol) {

await miembro.roles.add(rol)
.catch(() => {});

}

await miembro.send(`
━━━━━━━━━━━━━━━━━━
✅ WHITELIST ACEPTADA
━━━━━━━━━━━━━━━━━━

Hola ${miembro.user.username},

Tu whitelist fue aceptada en:

🏙️ ${interaction.guild.name}

Ya puedes entrar y disfrutar del servidor.

Recuerda:
• Mantener buen rol
• Respetar las normas
• Disfrutar la experiencia RP

🎉 ¡Bienvenido!

━━━━━━━━━━━━━━━━━━
`).catch(() => {});

await interaction.reply({
content:
'✅ Whitelist aceptada',
ephemeral: true
});

} catch (error) {

console.log(error);

await interaction.reply({
content:
'❌ Error aprobando whitelist',
ephemeral: true
}).catch(() => {});

}

}

// RECHAZAR WHITELIST

if (
interaction.customId.startsWith(
'rechazar_'
)
) {

try {

const userId =
interaction.customId.split('_')[1];

const miembro =
await interaction.guild.members.fetch(
userId
);

await miembro.send(`
━━━━━━━━━━━━━━━━━━
❌ WHITELIST RECHAZADA
━━━━━━━━━━━━━━━━━━

Hola ${miembro.user.username},

Tu solicitud de whitelist fue rechazada en:

🏙️ ${interaction.guild.name}

Posibles motivos:
• Información insuficiente
• Mala redacción
• Poco conocimiento RP

Puedes volver a intentarlo más adelante.

📋 Gracias por postularte.

━━━━━━━━━━━━━━━━━━
`).catch(() => {});

await interaction.reply({
content:
'❌ Whitelist rechazada',
ephemeral: true
});

} catch (error) {

console.log(error);

await interaction.reply({
content:
'❌ Error rechazando whitelist',
ephemeral: true
}).catch(() => {});

}

}

}

// ===============================
// MODALS
// ===============================

if (
interaction.isModalSubmit()
) {

// MODAL VERIFICACION

if (
interaction.customId ===
'modal_verificacion'
) {

const codigo =
interaction.fields.getTextInputValue(
'codigo'
);

const codigoGuardado =
codigos[
interaction.user.id
];

if (
codigo !== codigoGuardado
) {

return interaction.reply({
content:
'❌ Código incorrecto',
ephemeral: true
});

}

const rolNo =
interaction.guild.roles.cache.get(
ROL_NO_VERIFICADO
);

const rolSi =
interaction.guild.roles.cache.get(
ROL_VERIFICADO
);

try {

if (rolSi) {

await interaction.member.roles.add(
rolSi
);

}

if (rolNo) {

await interaction.member.roles.remove(
rolNo
);

}

} catch {

return interaction.reply({
content:
'❌ Error permisos roles',
ephemeral: true
});

}

delete codigos[
interaction.user.id
];

await interaction.reply({
content:
'✅ Verificación completada',
ephemeral: true
});

}

// MODAL WHITELIST

if (
interaction.customId ===
'modal_whitelist'
) {

const nombre =
interaction.fields.getTextInputValue(
'nombre'
);

const edad =
interaction.fields.getTextInputValue(
'edad'
);

const experiencia =
interaction.fields.getTextInputValue(
'experiencia'
);

const canal =
interaction.guild.channels.cache.get(
CANAL_WHITELIST
);

const embed =
new EmbedBuilder()
.setTitle('📋 Nueva whitelist')
.addFields(
{
name: 'Usuario',
value: `${interaction.user}`
},
{
name: 'Nombre RP',
value: nombre
},
{
name: 'Edad RP',
value: edad
},
{
name: 'Experiencia',
value: experiencia
}
)
.setColor('Blue');

const aprobar =
new ButtonBuilder()
.setCustomId(
`aprobar_${interaction.user.id}`
)
.setLabel('✅ Aprobar')
.setStyle(ButtonStyle.Success);

const rechazar =
new ButtonBuilder()
.setCustomId(
`rechazar_${interaction.user.id}`
)
.setLabel('❌ Rechazar')
.setStyle(ButtonStyle.Danger);

const fila =
new ActionRowBuilder()
.addComponents(
aprobar,
rechazar
);

await canal.send({
embeds: [embed],
components: [fila]
});

await interaction.reply({
content:
'✅ Whitelist enviada',
ephemeral: true
});

}

}

}
);

client.login(TOKEN);