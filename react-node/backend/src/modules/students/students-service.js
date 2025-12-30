const { ApiError, sendAccountVerificationEmail } = require("../../utils");
const {
  findAllStudents,
  countAllStudents,
  findStudentDetail,
  addStudentRecord,
  updateStudentRecord,
  deleteStudentById,
} = require("./students-repository");
const { findUserById } = require("../../shared/repository");

const checkStudentId = async (id) => {
    const isStudentFound = await findUserById(id);
    if (!isStudentFound) {
        throw new ApiError(404, "Student not found");
    }
}

const getAllStudents = async (payload) => {
    try {
        const page = Math.max(1, parseInt(payload.page, 10) || 1);
        const limit = Math.max(1, Math.min(100, parseInt(payload.limit, 10) || 10));
        
        const repositoryPayload = {
            search: payload.search || null,
            class: payload.class || null,
            section: payload.section || null,
            page,
            limit
        };
        
        const [students, total] = await Promise.all([
            findAllStudents(repositoryPayload),
            countAllStudents(repositoryPayload)
        ]);
        
        const totalPages = Math.ceil(total / limit);
        const hasNextPage = page < totalPages;
        const hasPrevPage = page > 1;
        
        return {
            students,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNextPage,
                hasPrevPage
            }
        };
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(500, "Unable to fetch students");
    }
}

const getStudentDetail = async (id) => {
    try {
        if (!id || isNaN(parseInt(id, 10))) {
            throw new ApiError(400, "Invalid student ID");
        }
        
        await checkStudentId(id);

        const student = await findStudentDetail(id);
        if (!student) {
            throw new ApiError(404, "Student not found");
        }

        return student;
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(500, "Unable to fetch student details");
    }
}

const addNewStudent = async (payload) => {
    try {
        if (!payload.email || !payload.name || !payload.password || !payload.roll || !payload.class_name || !payload.section_name) {
            throw new ApiError(400, "Name, Email, Password, Roll, Class name and Section name are required");
        }
        
        const result = await addStudentRecord(payload);
        if (!result.status) {
            throw new ApiError(500, result.message || "Unable to add student");
        }

        return { message: result.message || "Student added successfully" };
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(500, "Unable to add student");
    }
}

const updateStudent = async (payload) => {
    try {
        if (!payload.userId) {
            throw new ApiError(400, "Student ID is required");
        }
        
        await checkStudentId(payload.userId);
        
        const result = await updateStudentRecord(payload);
        if (!result.status) {
            throw new ApiError(500, result.message || "Unable to update student");
        }

        return { message: result.message || "Student updated successfully" };
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(500, "Unable to update student");
    }
}

const deleteStudent = async (userId) => {
    try {
        if (!userId || isNaN(parseInt(userId, 10))) {
            throw new ApiError(400, "Invalid student ID");
        }
        
        await checkStudentId(userId);
        
        const affectedRow = await deleteStudentById(userId);
        if (affectedRow <= 0) {
            throw new ApiError(500, "Unable to delete student");
        }
        
        return { message: "Student deleted successfully" };
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(500, "Unable to delete student");
    }
}

module.exports = {
    getAllStudents,
    getStudentDetail,
    addNewStudent,
    updateStudent,
    deleteStudent,
};
