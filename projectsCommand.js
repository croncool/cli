/* Copyright 2013 - 2026 Waiterio LLC */
import { inspect } from 'node:util'

import { fail, printJson, withJson } from '@monorepool/agentfirst/output.js'
import * as commander from 'commander'

import ensureAuth from './ensureAuth.js'
import api from './request.js'

const projectOptionFields = Object.freeze([
  'logo',
  'colorPrimary',
  'colorSecondary',
  'workflowServiceUrl',
  'iframeUrlJob',
])

function withProjectOptions(command) {
  return command
    .option('--logo <url>', 'project logo URL')
    .option('--color-primary <hex>', 'primary brand color (#rrggbb)')
    .option('--color-secondary <hex>', 'secondary brand color (#rrggbb)')
    .option('--workflow-service-url <url>', 'durable-workflow callback origin')
    .option('--iframe-url-job <url>', 'job detail iframe URL template')
}

function getProjectChanges(options) {
  return Object.fromEntries(
    projectOptionFields
      .filter(field => options[field] !== undefined)
      .map(field => [field, options[field]]),
  )
}

function projectsCommand() {
  const command = new commander.Command('projects')
  command.description('manage projects')

  // croncool projects list
  withJson(command.command('list').description('list projects')).action(
    async options => {
      try {
        await ensureAuth()

        const projects = await api.get('/api/projects')

        if (options.json) {
          printJson(projects)
        } else if (projects.length === 0) {
          console.log('No projects found')
        } else {
          console.log(`Found ${projects.length} project(s):`)
          projects.forEach((project, index) => {
            const name = project.name || project._id
            console.log(`${index + 1}. ${name} (${project._id})`)
          })
        }
      } catch (error) {
        fail(error, { json: options.json })
      }
    },
  )

  // croncool projects get [projectIdOrName]
  withJson(
    command
      .command('get [projectIdOrName]')
      .description(
        'get projects (raw JSON), or a single project by id or name',
      ),
  ).action(async (projectIdOrName, options) => {
    try {
      await ensureAuth()

      if (projectIdOrName) {
        const project = await api.get(`/api/projects/${projectIdOrName}`)

        if (options.json) {
          printJson(project)
        } else if (project) {
          console.log(inspect(project, { colors: true, depth: null }))
        } else {
          console.log('Project not found')
        }
      } else {
        const projects = await api.get('/api/projects')

        if (options.json) {
          printJson(projects)
        } else {
          console.log(inspect(projects, { colors: true, depth: null }))
        }
      }
    } catch (error) {
      fail(error, { json: options.json })
    }
  })

  // croncool projects read <projectIdOrName>
  withJson(
    command
      .command('read <projectIdOrName>')
      .description('read a project formatted for the terminal'),
  ).action(async (projectIdOrName, options) => {
    try {
      await ensureAuth()

      const project = await api.get(`/api/projects/${projectIdOrName}`)

      if (options.json) {
        printJson(project)

        return
      }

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
      if (project.organizationId) {
        fields.push(`${cyan('organizationId')}  ${project.organizationId}`)
      }
      if (project.countryCode) {
        fields.push(`${cyan('countryCode')}  ${project.countryCode}`)
      }
      if (project.creationTime) {
        fields.push(`${cyan('created')}  ${project.creationTime}`)
      }
      if (project.lastEditTime) {
        fields.push(`${cyan('edited')}   ${project.lastEditTime}`)
      }

      if (fields.length > 0) {
        fields.forEach(line => console.log(line))
      }

      console.log()
    } catch (error) {
      fail(error, { json: options.json })
    }
  })

  // croncool projects create <name> [--color-primary ...] [--color-secondary ...]
  withJson(
    withProjectOptions(
      command
        .command('create <name>')
        .description('create a project with optional brand and callback data'),
    ),
  ).action(async (name, options) => {
    try {
      await ensureAuth()

      const project = await api.post('/api/projects', {
        name,
        ...getProjectChanges(options),
      })

      if (options.json) {
        printJson({
          ok: true,
          id: project._id,
          name: project.name,
          colorPrimary: project.colorPrimary,
          colorSecondary: project.colorSecondary,
        })

        return
      }

      console.log(`Created project: ${project.name} (${project._id})`)
    } catch (error) {
      fail(error, { json: options.json })
    }
  })

  // croncool projects update <projectIdOrName> [--color-primary ...] [--color-secondary ...]
  withJson(
    withProjectOptions(
      command
        .command('update <projectIdOrName>')
        .description('update a project without replacing unspecified fields'),
    ).option('--name <name>', 'rename the project'),
  ).action(async (projectIdOrName, options) => {
    try {
      await ensureAuth()

      const existing = await api.get(`/api/projects/${projectIdOrName}`)

      if (!existing) {
        throw new Error(`Project ${projectIdOrName} not found`)
      }

      const changes = {
        ...(options.name === undefined ? {} : { name: options.name }),
        ...getProjectChanges(options),
      }

      if (Object.keys(changes).length === 0) {
        throw new Error('Nothing to update. Pass at least one project option.')
      }

      const project = await api.put(`/api/projects/${existing._id}`, {
        ...existing,
        ...changes,
        _id: existing._id,
        lastEditTime: new Date().toISOString(),
      })

      if (options.json) {
        printJson({
          ok: true,
          id: project._id,
          name: project.name,
          colorPrimary: project.colorPrimary,
          colorSecondary: project.colorSecondary,
          changed: Object.keys(changes).sort(),
        })

        return
      }

      console.log(`Updated project: ${project.name} (${project._id})`)
    } catch (error) {
      fail(error, { json: options.json })
    }
  })

  return command
}

export default projectsCommand
