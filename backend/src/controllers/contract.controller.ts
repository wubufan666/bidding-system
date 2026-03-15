import { Request, Response, NextFunction } from 'express'
import { ContractService } from '../services/contract.service'
import { AuthRequest } from '../middlewares/auth'

const contractService = new ContractService()

export const getContracts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, pageSize = 10, keyword, status, projectId, supplierId } = req.query

    const result = await contractService.getContracts({
      page: Number(page),
      pageSize: Number(pageSize),
      keyword: keyword as string,
      status: status ? Number(status) : undefined,
      projectId: projectId as string,
      supplierId: supplierId as string
    })

    res.json({
      status: 'success',
      data: result
    })
  } catch (error) {
    next(error)
  }
}

export const getContract = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const contract = await contractService.getContractById(id)

    res.json({
      status: 'success',
      data: contract
    })
  } catch (error) {
    next(error)
  }
}

export const createContract = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const currentUser = req.user!
    const data = req.body

    const contract = await contractService.createContract(data, currentUser.userId)

    res.status(201).json({
      status: 'success',
      data: contract,
      message: '合同创建成功'
    })
  } catch (error) {
    next(error)
  }
}

export const updateContract = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const data = req.body

    const contract = await contractService.updateContract(id, data)

    res.json({
      status: 'success',
      data: contract,
      message: '合同更新成功'
    })
  } catch (error) {
    next(error)
  }
}

export const deleteContract = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    await contractService.deleteContract(id)

    res.json({
      status: 'success',
      message: '合同删除成功'
    })
  } catch (error) {
    next(error)
  }
}

export const approveContract = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const contract = await contractService.approveContract(id)

    res.json({
      status: 'success',
      data: contract,
      message: '合同审批通过'
    })
  } catch (error) {
    next(error)
  }
}

export const rejectContract = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const contract = await contractService.rejectContract(id)

    res.json({
      status: 'success',
      data: contract,
      message: '合同已拒绝'
    })
  } catch (error) {
    next(error)
  }
}
