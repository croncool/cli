/* Copyright 2013 - 2026 Waiterio LLC */
const { inspect } = require('node:util')
const commander = require('commander')
const isLoggedInSession = require('./session/isLoggedInSession.js')
const login = require('./login.js')
const api = require('./request.js')

async function ensureLoggedIn() {
  if (!isLoggedInSession()) {
    console.log('Please login first')
    await login()
  }
}

function projectsCommand() {
  const command = new commander.Command('projects')
  command.description('manage projects')

  // croncool projects list
  command
    .command('list')
    .description('list projects')
    .action(async () => {
      try {
        await ensureLoggedIn()

        const projects = await api.get('/api/projects')

        if (projects.length === 0) {
          console.log('No projects found')
        } else {
          console.log(`Found ${projects.length} project(s):`)
          projects.forEach((project, index) => {
            const name = project.name || project._id
            console.log(`${index + 1}. ${name} (${project._id})`)
          })
        }
      } catch (error) {
        console.error('error', error.message)
        process.exitCode = 1
      }
    })

  // croncool projects get [projectIdOrName]
  command
    .command('get [projectIdOrName]')
    .description('get projects (raw JSON), or a single project by id or name')
    .action(async projectIdOrName => {
      try {
        await ensureLoggedIn()

        if (projectIdOrName) {
          const project = await api.get(`/api/projects/${projectIdOrName}`)

          if (project) {
            console.log(inspect(project, { colors: true, depth: null }))
          } else {
            console.log('Project not found')
          }
        } else {
          const projects = await api.get('/api/projects')
          console.log(inspect(projects, { colors: true, depth: null }))
        }
      } catch (error) {
        console.error('error', error.message)
        process.exitCode = 1
      }
    })

  // croncool projects read <projectIdOrName>
  command
    .command('read <projectIdOrName>')
    .description('read a project formatted for the terminal')
    .action(async projectIdOrName => {
      try {
        await ensureLoggedIn()

        const project = await api.get(`/api/projects/${projectIdOrName}`)

        if (!project) {
          console.log('Project not found')

          return
        }

        const dim = text => `\x1b[2m${text}\x1b[0m`
        const bold = text => `\x1b[1m${text}\x1b[0m`
        const cyan = text => `\x1b[36m${text}\x1b[0m`

        console.log()
        const name = project.name || project._id
        console.log(bold(name))
        console.log(dim(project._id))
        console.log()

        const fields = []
        if (project.organizationId) fields.push(`${cyan('organizationId')}  ${project.organizationId}`)
        if (project.countryCode) fields.push(`${cyan('countryCode')}  ${project.countryCode}`)
        if (project.creationTime) fields.push(`${cyan('created')}  ${project.creationTime}`)
        if (project.lastEditTime) fields.push(`${cyan('edited')}   ${project.lastEditTime}`)

        if (fields.length > 0) {
          fields.forEach(line => console.log(line))
        }

        console.log()
      } catch (error) {
        console.error('error', error.message)
        process.exitCode = 1
      }
    })

  return command
}

module.exports = projectsCommand
