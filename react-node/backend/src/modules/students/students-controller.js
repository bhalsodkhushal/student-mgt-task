const asyncHandler = require("express-async-handler");
const { getAllStudents, addNewStudent, updateStudent, getStudentDetail, deleteStudent } = require("./students-service");

const handleGetAllStudents = asyncHandler(async (req, res) => {
    const { page, limit, search, class: className, section } = req.query;
    const payload = { 
        page, 
        limit, 
        search, 
        class: className, 
        section 
    };
    const result = await getAllStudents(payload);
    res.json(result);
});

const handleAddStudent = asyncHandler(async (req, res) => {
    const payload = req.body;
    const message = await addNewStudent(payload);
    res.json(message);
});

const handleUpdateStudent = asyncHandler(async (req, res) => {
    const { id: userId } = req.params;
    const payload = req.body;
    const message = await updateStudent({ ...payload, userId });
    res.json(message);
});

const handleGetStudentDetail = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const student = await getStudentDetail(id);
    res.json(student);
});

const handleDeleteStudent = asyncHandler(async (req, res) => {
    const { id: userId } = req.params;
    const message = await deleteStudent(userId);
    res.json(message);
});

module.exports = {
  handleGetAllStudents,
  handleAddStudent,
  handleUpdateStudent,
  handleGetStudentDetail,
  handleDeleteStudent,
};
