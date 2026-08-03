/* Copyright 2013 - 2026 Waiterio LLC */
const { inspect } = require('node:util')
const commander = require('commander')
const isLoggedInSession = require('./session/isLoggedInSession.js')
const login = require('./login.js')
const getConfig = require('./getConfig.js')
const api = require('./request.js')

async function ensureLoggedIn() {
  if (!isLoggedInSession()) {
    console.log('Please login first')
    await login()
  }
}

function getJobsPath(projectId) {
  const parameters = {}
  if (projectId) parameters.projectId = projectId
  const query = new URLSearchParams(parameters).toString()
  return query ? `/api/jobs?${query}` : '/api/jobs'
}

function jobsCommand() {
  const command = new commander.Command('jobs')
  command.description('manage jobs')

  // croncool jobs list
  command
    .command('list')
    .description('list jobs')
    .option('--projectId [projectId]', 'project id')
    .option('-n, --limit [limit]', 'limit number of results')
    .action(async options => {
      try {
        await ensureLoggedIn()

        const config = getConfig()
        const projectId = options.projectId || config?.projectId

        let jobs = await api.get(getJobsPath(projectId))

        if (options.limit) {
          jobs = jobs.slice(0, parseInt(options.limit, 10))
        } else {
          jobs = jobs.slice(0, 10)
        }

        if (jobs.length === 0) {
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
        console.error('error', error.message)
        process.exitCode = 1
      }
    })

  // croncool jobs get [jobId]
  command
    .command('get [jobId]')
    .description('get jobs (raw JSON), or a single job by id')
    .option('--projectId [projectId]', 'project id')
    .option('-n, --limit [limit]', 'limit number of results')
    .action(async (jobId, options) => {
      try {
        await ensureLoggedIn()

        if (jobId) {
          const job = await api.get(`/api/jobs/${jobId}`)

          if (job) {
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
          console.log(inspect(jobs, { colors: true, depth: null }))
        }
      } catch (error) {
        console.error('error', error.message)
        process.exitCode = 1
      }
    })

  // croncool jobs read <jobId>
  command
    .command('read <jobId>')
    .description('read a job formatted for the terminal')
    .action(async jobId => {
      try {
        await ensureLoggedIn()

        const job = await api.get(`/api/jobs/${jobId}`)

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
        if (job.schedule) fields.push(`${cyan('schedule')}  ${job.schedule}`)
        if (job.url) fields.push(`${cyan('url')}  ${job.url}`)
        if (job.method) fields.push(`${cyan('method')}  ${job.method}`)
        if (job.enabled != null) fields.push(`${cyan('enabled')}  ${job.enabled}`)
        if (job.projectId) fields.push(`${cyan('projectId')}  ${job.projectId}`)
        if (job.lastExecutionTime) fields.push(`${cyan('lastExecution')}  ${job.lastExecutionTime}`)
        if (job.lastExecutionStatus) fields.push(`${cyan('lastStatus')}  ${job.lastExecutionStatus}`)
        if (job.creationTime) fields.push(`${cyan('created')}  ${job.creationTime}`)
        if (job.lastEditTime) fields.push(`${cyan('edited')}   ${job.lastEditTime}`)

        if (fields.length > 0) {
          fields.forEach(line => console.log(line))
        }

        console.log()
      } catch (error) {
        console.error('error', error.message)
        process.exitCode = 1
      }
    })

  // croncool jobs execute <jobId>
  command
    .command('execute <jobId>')
    .description('execute a job immediately')
    .action(async jobId => {
      try {
        await ensureLoggedIn()

        await api.post(`/api/jobs/${jobId}/execute`)
        console.log(`Job ${jobId} executed successfully`)
      } catch (error) {
        console.error('error', error.message)
        process.exitCode = 1
      }
    })

  // croncool jobs delete <jobId>
  command
    .command('delete <jobId>')
    .description('delete a job')
    .action(async jobId => {
      try {
        await ensureLoggedIn()

        await api.del(`/api/jobs/${jobId}`)
        console.log(`Job ${jobId} deleted successfully`)
      } catch (error) {
        console.error('error', error.message)
        process.exitCode = 1
      }
    })

  return command
}

module.exports = jobsCommand
