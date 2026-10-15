/* Copyright 2013 - 2026 Waiterio LLC */
import { inspect } from 'node:util'

import { fail, printJson, withJson } from '@monorepool/agentfirst/output.js'
import * as commander from 'commander'

import ensureAuth from './ensureAuth.js'
import getConfig from './getConfig.js'
import api from './request.js'

function getJobsPath(projectId) {
  const parameters = {}
  if (projectId) {
    parameters.projectId = projectId
  }
  const query = new URLSearchParams(parameters).toString()
  return query ? `/api/jobs?${query}` : '/api/jobs'
}

function jobsCommand() {
  const command = new commander.Command('jobs')
  command.description('manage jobs')

  // croncool jobs list
  withJson(
    command
      .command('list')
      .description('list jobs')
      .option('--projectId [projectId]', 'project id')
      .option('-n, --limit [limit]', 'limit number of results'),
  ).action(async options => {
    try {
      await ensureAuth()

      const config = getConfig()
      const projectId = options.projectId || config?.projectId

      let jobs = await api.get(getJobsPath(projectId))

      if (options.limit) {
        jobs = jobs.slice(0, parseInt(options.limit, 10))
      } else {
        jobs = jobs.slice(0, 10)
      }

      if (options.json) {
        printJson(jobs)
      } else if (jobs.length === 0) {
        console.log('No jobs found')
      } else {
        console.log(`Found ${jobs.length} job(s):`)
        jobs.forEach((job, index) => {
          const name = job.name || job._id
          const schedule = job.schedule ? ` [${job.schedule}]` : ''
          console.log(`${index + 1}. ${name}${schedule} (${job._id})`)
        })
      }
    } catch (error) {
      fail(error, { json: options.json })
    }
  })

  // croncool jobs get [jobId]
  withJson(
    command
      .command('get [jobId]')
      .description('get jobs (raw JSON), or a single job by id')
      .option('--projectId [projectId]', 'project id')
      .option('-n, --limit [limit]', 'limit number of results'),
  ).action(async (jobId, options) => {
    try {
      await ensureAuth()

      if (jobId) {
        const job = await api.get(`/api/jobs/${jobId}`)

        if (options.json) {
          printJson(job)
        } else if (job) {
          console.log(inspect(job, { colors: true, depth: null }))
        } else {
          console.log('Job not found')
        }
      } else {
        const config = getConfig()
        const projectId = options.projectId || config?.projectId
        let jobs = await api.get(getJobsPath(projectId))
        if (options.limit) {
          jobs = jobs.slice(0, parseInt(options.limit, 10))
        } else {
          jobs = jobs.slice(0, 10)
        }
        if (options.json) {
          printJson(jobs)
        } else {
          console.log(inspect(jobs, { colors: true, depth: null }))
        }
      }
    } catch (error) {
      fail(error, { json: options.json })
    }
  })

  // croncool jobs read <jobId>
  withJson(
    command
      .command('read <jobId>')
      .description('read a job formatted for the terminal'),
  ).action(async (jobId, options) => {
    try {
      await ensureAuth()

      const job = await api.get(`/api/jobs/${jobId}`)

      if (options.json) {
        printJson(job)

        return
      }

      if (!job) {
        console.log('Job not found')

        return
      }

      const dim = text => `\x1b[2m${text}\x1b[0m`
      const bold = text => `\x1b[1m${text}\x1b[0m`
      const cyan = text => `\x1b[36m${text}\x1b[0m`

      console.log()
      const name = job.name || job._id
      console.log(bold(name))
      console.log(dim(job._id))
      console.log()

      const fields = []
      if (job.schedule) {
        fields.push(`${cyan('schedule')}  ${job.schedule}`)
      }
      if (job.url) {
        fields.push(`${cyan('url')}  ${job.url}`)
      }
      if (job.method) {
        fields.push(`${cyan('method')}  ${job.method}`)
      }
      if (job.enabled != null) {
        fields.push(`${cyan('enabled')}  ${job.enabled}`)
      }
      if (job.projectId) {
        fields.push(`${cyan('projectId')}  ${job.projectId}`)
      }
      if (job.lastExecutionTime) {
        fields.push(`${cyan('lastExecution')}  ${job.lastExecutionTime}`)
      }
      if (job.lastExecutionStatus) {
        fields.push(`${cyan('lastStatus')}  ${job.lastExecutionStatus}`)
      }
      if (job.creationTime) {
        fields.push(`${cyan('created')}  ${job.creationTime}`)
      }
      if (job.lastEditTime) {
        fields.push(`${cyan('edited')}   ${job.lastEditTime}`)
      }

      if (fields.length > 0) {
        fields.forEach(line => console.log(line))
      }

      console.log()
    } catch (error) {
      fail(error, { json: options.json })
    }
  })

  // croncool jobs execute <jobId>
  withJson(
    command.command('execute <jobId>').description('execute a job immediately'),
  ).action(async (jobId, options) => {
    try {
      await ensureAuth()

      await api.post(`/api/jobs/${jobId}/execute`)

      if (options.json) {
        printJson({ ok: true, id: jobId, executed: true })
      } else {
        console.log(`Job ${jobId} executed successfully`)
      }
    } catch (error) {
      fail(error, { json: options.json })
    }
  })

  // croncool jobs delete <jobId>
  withJson(
    command.command('delete <jobId>').description('delete a job'),
  ).action(async (jobId, options) => {
    try {
      await ensureAuth()

      await api.del(`/api/jobs/${jobId}`)

      if (options.json) {
        printJson({ ok: true, id: jobId, deleted: true })
      } else {
        console.log(`Job ${jobId} deleted successfully`)
      }
    } catch (error) {
      fail(error, { json: options.json })
    }
  })

  return command
}

export default jobsCommand
