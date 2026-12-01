module.exports.info = {
	name: "map",
	description: "Get map info",
	aliases: ["maps"],
	usage: ["map"],
	module: "Game Assets",
	optional: true
}

const Discord = require('discord.js')

module.exports.execute = async (client, message, args, send) => {

	const maps = await client.getMaps()
	if (!args[0]) args = ['ascent']

	let findMap = maps.find(m => m.displayName.toLowerCase() === args.join(' ').toLowerCase())
	if (!findMap) return send(message, "Map not found.")

	const getMapImage = (map) => {
		return map.displayIcon || map.splash || map.stylizedBackgroundImage || map.backgroundImage || map.listViewIconTall || map.listViewIcon || null
	}

	const updateMapEmbed = (map) => {
		const image = getMapImage(map)
		mapEmb
			.setTitle("Map - " + map.displayName)
			.setColor(382111)
			.setThumbnail(map.listViewIcon || null)
			.setImage(image)
			.setDescription(image ? "** **" : "Only preview available -->")
	}

	let mapsList = maps.map(m => m.displayName.toLowerCase())
	mapsList = [...new Set(mapsList)].slice(0, 25)

	let row = new Discord.ActionRowBuilder()
		.addComponents([new Discord.StringSelectMenuBuilder()
			.addOptions(mapsList.map(map => ({ label: map, value: map }))).setCustomId("maps").setPlaceholder("Select map")])

	let mapEmb = new Discord.EmbedBuilder()
	updateMapEmbed(findMap)

	let msg = await send(message, { embeds: [mapEmb], components: [row] })

	const filter = (interaction) => interaction.user.id === message.author.id
	const collector = msg.createMessageComponentCollector({ filter, time: 76000, errors: ['time'] })
	collector.on("collect", async i => {
		if (i.customId === 'maps') {
			findMap = maps.find(m => m.displayName.toLowerCase() === i.values[0].toLowerCase())
			if (!findMap) {
				return i.reply({
					content: "Map not found.",
					ephemeral: true
				})
			}

			updateMapEmbed(findMap)

			send(msg, { edit: true, embeds: [mapEmb] })
		}
	})
	collector.on("end", () => {
		row.components[0].setDisabled(true)
		msg.edit({ components: [row] })
	})
}