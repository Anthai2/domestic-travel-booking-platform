import {
  createAttraction,
  getAttractions,
  getManagedAttractions,
  updateAttraction,
  deleteAttraction,
} from "./attraction.service.js";
import { sendSuccess } from "../../utils/response.js";

export const createAttractionHandler = async (req, res, next) => {
  try {
    const attraction = await createAttraction(req.body, req.user);

    return sendSuccess(res, {
      status: 201,
      message: "Create attraction successfully",
      data: { attraction },
    });
  } catch (error) {
    next(error);
  }
};

export const getAttractionsHandler = async (req, res, next) => {
  try {
    const result = await getAttractions(req.query);

    return sendSuccess(res, {
      status: 200,
      message: "Get attractions successfully",
      data: { items: result.items },
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getManagedAttractionsHandler = async (req, res, next) => {
  try {
    const result = await getManagedAttractions(req.user, req.query);

    return sendSuccess(res, {
      status: 200,
      message: "Get managed attractions successfully",
      data: { items: result.items },
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getAttractionByIdHandler = async (req, res, next) => {
  try {
    const attraction = await getAttractionById(req.params.id);

    return sendSuccess(res, {
      status: 200,
      message: "Get attraction successfully",
      data: { attraction },
    });
  } catch (error) {
    next(error);
  }
};

export const updateAttractionHandler = async (req, res, next) => {
  try {
    const attraction = await updateAttraction(
      req.params.id,
      req.body,
      req.user,
    );

    return sendSuccess(res, {
      status: 200,
      message: "Update attraction successfully",
      data: { attraction },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAttractionHandler = async (req, res, next) => {
  try {
    await deleteAttraction(req.params.id, req.user);

    return sendSuccess(res, {
      status: 200,
      message: "Delete attraction successfully",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
