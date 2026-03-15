import { Request, Response, NextFunction } from 'express'
import { SupplierService } from '../services/supplier.service'
import { AuthRequest } from '../middlewares/auth'

const supplierService = new SupplierService()

export const getSuppliers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, pageSize = 10, keyword, status } = req.query

    const result = await supplierService.getSuppliers({
      page: Number(page),
      pageSize: Number(pageSize),
      keyword: keyword as string,
      status: status ? Number(status) : undefined
    })

    res.json({
      status: 'success',
      data: result
    })
  } catch (error) {
    next(error)
  }
}

export const getSupplier = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const supplier = await supplierService.getSupplierById(id)

    res.json({
      status: 'success',
      data: supplier
    })
  } catch (error) {
    next(error)
  }
}

export const createSupplier = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const currentUser = req.user!
    const data = req.body

    const supplier = await supplierService.createSupplier(data, currentUser.userId)

    res.status(201).json({
      status: 'success',
      data: supplier,
      message: '供应商创建成功'
    })
  } catch (error) {
    next(error)
  }
}

export const updateSupplier = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const data = req.body

    const supplier = await supplierService.updateSupplier(id, data)

    res.json({
      status: 'success',
      data: supplier,
      message: '供应商更新成功'
    })
  } catch (error) {
    next(error)
  }
}

export const deleteSupplier = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    await supplierService.deleteSupplier(id)

    res.json({
      status: 'success',
      message: '供应商删除成功'
    })
  } catch (error) {
    next(error)
  }
}

export const auditSupplier = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const { approved } = req.body

    const supplier = await supplierService.auditSupplier(id, approved)

    res.json({
      status: 'success',
      data: supplier,
      message: approved ? '供应商审核通过' : '供应商审核拒绝'
    })
  } catch (error) {
    next(error)
  }
}
